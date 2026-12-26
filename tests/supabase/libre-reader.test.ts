// @vitest-environment node
import { createHash } from 'node:crypto'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

let handler: (req: Request) => Response | Promise<Response>

const env: Record<string, string> = {
  SUPABASE_URL: 'http://sb.test',
  SUPABASE_ANON_KEY: 'anon',
  SENSOR_ENCRYPTION_KEY: Buffer.alloc(32, 7).toString('base64'),
}
let rows: Record<string, string>[] = []
let libre: ReturnType<typeof vi.fn<typeof fetch>>

beforeAll(async () => {
  vi.stubGlobal('Deno', { serve: (h: typeof handler) => (handler = h) })
  await import('../../supabase/functions/libre-reader/index.ts')
})

beforeEach(async () => {
  for (const method of ['log', 'warn', 'error'] as const) vi.spyOn(console, method).mockImplementation(() => {})
  // Globals are restored between tests, and the function reads its settings on every request.
  vi.stubGlobal('Deno', { env: { get: (name: string) => env[name] } })
  rows = []
  libre = vi.fn<typeof fetch>().mockRejectedValue(new Error('unexpected request'))
  // Supabase answers from memory; everything else goes to the programmed LibreLinkUp answers.
  vi.mocked(fetch).mockReset().mockImplementation(async (input, init) => {
    const url = String(input)
    if (url === 'http://sb.test/auth/v1/user') return Response.json({ id: 'user-1' })
    if (!url.startsWith('http://sb.test/rest/v1/user_sensor')) return libre(input, init)
    if (init?.method === 'POST') rows = [JSON.parse(String(init.body))]
    return Response.json(rows)
  })
  await save('a@b.c', 'pw')
})

const api = 'https://api.libreview.io'
const sha = (value: string) => createHash('sha256').update(value).digest('hex')

/** Answers the requests to LibreLinkUp in order, with the given JSON bodies. */
function libreAnswers(...bodies: unknown[]) {
  for (const body of bodies) libre.mockResolvedValueOnce(Response.json(body))
  return libre
}

const call = (body: unknown = {}, headers: Record<string, string> = { Authorization: 'Bearer jwt' }) =>
  handler(new Request('http://fn.test', { method: 'POST', headers, body: JSON.stringify(body) }))

const save = (email: string, password: string) => call({ action: 'save', email, password })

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

  it('requires the caller to be signed in', async () => {
    expect(await errorOf(await call({}, {}))).toBe('Usuário não autenticado')
  })

  it.each([{ action: 'save' }, { action: 'save', email: 'a@b.c' }, { action: 'save', password: 'pw' }])(
    'requires e-mail and password to save (%j)',
    async (body) => {
      expect(await errorOf(await call(body))).toBe('Email e senha obrigatórios')
    },
  )

  it('stores the password encrypted and signs in with it as typed', async () => {
    expect(rows[0]).toMatchObject({ user_id: 'user-1', email: 'a@b.c' })
    expect(JSON.stringify(rows[0])).not.toContain('"pw"')
    const mock = libreAnswers(loggedIn, connections, graph([measurement]))

    await call()

    expect(JSON.parse(String(mock.mock.calls[0][1]?.body))).toEqual({ email: 'a@b.c', password: 'pw' })
  })

  it('cannot decrypt a row moved to another account', async () => {
    rows = [{ ...rows[0], password_encrypted: rows[0].password_encrypted.replace(/^./, (c) => (c === 'A' ? 'B' : 'A')) }]

    expect((await call()).status).toBe(400)
    expect(libre).not.toHaveBeenCalled()
  })

  it('says when there is no sensor', async () => {
    rows = []

    expect(await errorOf(await call())).toBe('Nenhum sensor cadastrado')
  })

  it.each(['https://evil.test', 'http://api-eu.libreview.io', 'evil.test/x'])('never sends the credentials to %s', async (region) => {
    const mock = libreAnswers({ status: 0, data: { redirect: true, region } })

    expect((await call()).status).toBe(400)
    expect(mock).toHaveBeenCalledTimes(1)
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

  it('returns the reading in mg/dL when the account uses another unit', async () => {
    libreAnswers(loggedIn, connections, graph([{ ...measurement, Value: 6.8, ValueInMgPerDl: 123 }]))

    expect(await (await call()).json()).toMatchObject({ value: 123 })
  })

  it.each([
    ['eu', 'https://api-eu.libreview.io'],
    ['https://api-eu2.libreview.io', 'https://api-eu2.libreview.io'],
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

  /** Repeats one answer, giving up much later so that an unbounded loop fails instead of hanging. */
  function libreKeepsAnswering(body: unknown) {
    let calls = 0
    return libre.mockImplementation(async () => {
      if (++calls > 50) throw new Error('endless loop')
      return Response.json(body)
    })
  }

  it('gives up when the region redirects never end', async () => {
    const mock = libreKeepsAnswering({ status: 0, data: { redirect: true, region: 'eu' } })

    expect(await errorOf(await call())).toBe('Redirecionamentos demais no login')
    expect(mock).toHaveBeenCalledTimes(6)
  })

  it('gives up when the pending steps never end', async () => {
    const pending = { status: 4, data: { step: { type: 'tou' }, authTicket: { token: 'temp' }, user: { id: 'uid' } } }
    const mock = libreKeepsAnswering(pending)

    expect(await errorOf(await call())).toBe('Etapas pendentes demais no LibreLinkUp')
    // The login and then the steps.
    expect(mock).toHaveBeenCalledTimes(11)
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
    libre.mockRejectedValue('offline')

    expect(await errorOf(await call())).toBe('offline')
  })
})
