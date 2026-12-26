// @vitest-environment node
import { createHash } from 'node:crypto'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

let handler: (req: Request) => Response | Promise<Response>

beforeAll(async () => {
  vi.stubGlobal('Deno', { serve: (h: typeof handler) => (handler = h) })
  await import('../../supabase/functions/libre-reader/index')
})

beforeEach(() => {
  for (const method of ['log', 'warn', 'error'] as const) vi.spyOn(console, method).mockImplementation(() => {})
})

const api = 'https://api.libreview.io'
const sha = (value: string) => createHash('sha256').update(value).digest('hex')

/** Answers the outgoing requests in order, with the given JSON bodies. */
function libreAnswers(...bodies: unknown[]) {
  const mock = vi.mocked(fetch)
  mock.mockReset().mockRejectedValue(new Error('unexpected request'))
  for (const body of bodies) mock.mockResolvedValueOnce(new Response(JSON.stringify(body)))
  return mock
}

const call = (body: unknown = { email: 'a@b.c', password: 'pw' }) =>
  handler(new Request('http://fn.test', { method: 'POST', body: JSON.stringify(body) }))

const loggedIn = { status: 0, data: { authTicket: { token: 'tok' }, user: { id: 'uid' } } }
const connections = { data: [{ patientId: 'pat', firstName: 'A', lastName: 'B' }] }
const measurement = { Value: 123, TrendArrow: 3, FactoryTimestamp: 't', isHigh: false, isLow: false }
const graph = (measurementData: unknown[]) => ({ data: { connection: { glucoseMeasurement: { measurementData } } } })

async function errorOf(response: Response) {
  expect(response.status).toBe(400)
  return (await response.json()).error as string
}

describe('libre-reader function', () => {
  it('answers the CORS preflight', async () => {
    const response = await handler(new Request('http://fn.test', { method: 'OPTIONS' }))

    expect(response.status).toBe(200)
    expect(response.headers.get('Access-Control-Allow-Origin')).toBe('*')
    expect(response.headers.get('Access-Control-Allow-Headers')).toContain('authorization')
  })

  it.each([{}, { email: 'a@b.c' }, { password: 'pw' }])('requires e-mail and password (%j)', async (body) => {
    expect(await errorOf(await call(body))).toBe('Email e senha obrigatórios')
  })

  it('logs in and returns the latest measurement', async () => {
    const mock = libreAnswers(loggedIn, connections, graph([{ Value: 1 }, measurement]))

    const response = await call()

    expect(response.status).toBe(200)
    expect(response.headers.get('Content-Type')).toBe('application/json')
    expect(await response.json()).toEqual({ value: 123, trend: 3, date: 't', isHigh: false, isLow: false })
    expect(mock.mock.calls.map(([url]) => url)).toEqual([
      `${api}/llu/auth/login`, `${api}/llu/connections`, `${api}/llu/connections/pat/graph`,
    ])
    expect(mock.mock.calls[0][1]).toMatchObject({ method: 'POST', body: JSON.stringify({ email: 'a@b.c', password: 'pw' }) })
    expect(mock.mock.calls[1][1]?.headers).toMatchObject({ Authorization: 'Bearer tok', 'Account-Id': sha('uid') })
  })

  it.each([
    ['eu', 'https://api-eu.libreview.io'],
    ['https://other.test', 'https://other.test'],
  ])('follows the redirect to region %s', async (region, base) => {
    const mock = libreAnswers({ status: 0, data: { redirect: true, region } }, loggedIn, connections, graph([measurement]))

    expect((await call()).status).toBe(200)
    expect(mock.mock.calls[1][0]).toBe(`${base}/llu/auth/login`)
  })

  it('stops redirecting when no region is given', async () => {
    libreAnswers({ status: 0, data: { redirect: true } })

    expect(await errorOf(await call())).toContain('sem Token/ID')
  })

  it('accepts pending terms before continuing', async () => {
    const pending = { status: 4, data: { step: { type: 'tou' }, authTicket: { token: 'temp' }, user: { id: 'uid' } } }
    const mock = libreAnswers(pending, loggedIn, connections, graph([measurement]))

    expect((await call()).status).toBe(200)
    expect(mock.mock.calls[1][0]).toBe(`${api}/auth/continue/tou`)
    expect(mock.mock.calls[1][1]?.headers).toMatchObject({ Authorization: 'Bearer temp', 'Account-Id': sha('uid') })
  })

  it('fails when pending terms have no step', async () => {
    libreAnswers({ status: 4, data: {} })

    expect(await errorOf(await call())).toBe('Status 4 sem step type')
  })

  it.each([
    ['a refused login', [{ status: 2, error: { message: 'bad' } }], 'Erro API Login'],
    ['a login without token', [{ status: 0, data: {} }], 'sem Token/ID'],
    ['no followed sensor', [loggedIn, { data: [] }], 'Nenhum sensor vinculado'],
    ['an empty graph', [loggedIn, connections, graph([])], 'sem dados de glicose'],
  ])('reports %s', async (_case, bodies, message) => {
    libreAnswers(...bodies)

    expect(await errorOf(await call())).toContain(message)
  })

  it('reports non-Error failures as text', async () => {
    vi.mocked(fetch).mockRejectedValue('offline')

    expect(await errorOf(await call())).toBe('offline')
  })
})
