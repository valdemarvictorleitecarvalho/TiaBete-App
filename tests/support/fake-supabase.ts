import { vi } from 'vitest'

/** In-memory stand-in for the Supabase client, the external boundary of the app. */

export type Op = { method: string; args: unknown[] }
export type Query = { table: string; ops: Op[] }
export type Result = { data?: unknown; error?: unknown }
export type Handler = (query: Query) => Result | Promise<Result>

export type FakeUser = {
  id: string
  email?: string
  user_metadata: Record<string, unknown>
}

export function fakeUser(metadata: Record<string, unknown> = {}): FakeUser {
  return {
    id: 'user-1',
    email: 'ana@example.com',
    user_metadata: { name: 'Ana Souza', onboarding_completed: true, ...metadata },
  }
}

const CHAIN = ['select', 'insert', 'upsert', 'update', 'delete', 'eq', 'gte', 'lte', 'match', 'order', 'range', 'ilike', 'or', 'single', 'overrideTypes']

let session: FakeUser | null = null
const listeners = new Set<(event: string, session: { user: FakeUser } | null) => void>()
const handlers = new Map<string, Handler>()

export const queries: Query[] = []

export const operationOf = (query: Query) =>
  query.ops.find((op) => ['insert', 'upsert', 'update', 'delete'].includes(op.method))?.method ?? 'select'

export const argsOf = (query: Query, method: string) => query.ops.find((op) => op.method === method)?.args

export const queriesFor = (table: string, operation?: string) =>
  queries.filter((q) => q.table === table && (!operation || operationOf(q) === operation))

/** Programs the answer of every query against a table. Unprogrammed tables answer with no rows. */
export function onTable(table: string, handler: Handler | Result) {
  handlers.set(table, typeof handler === 'function' ? handler : () => handler)
}

function builder(table: string) {
  const query: Query = { table, ops: [] }
  queries.push(query)

  const run = async (): Promise<Result> => {
    const handler = handlers.get(table)
    if (handler) return { error: null, ...(await handler(query)) }
    const single = query.ops.some((op) => op.method === 'single')
    return { data: single ? null : [], error: null }
  }

  const chain: Record<string, unknown> = {
    then: (resolve: (r: Result) => unknown, reject: (e: unknown) => unknown) => run().then(resolve, reject),
  }
  for (const method of CHAIN) {
    chain[method] = (...args: unknown[]) => {
      query.ops.push({ method, args })
      return chain
    }
  }
  return chain
}

export function emitAuth(user: FakeUser | null) {
  session = user
  listeners.forEach((listener) => listener('TEST', user ? { user } : null))
}

/** Session restored when the app subscribes to auth changes. `undefined` = still loading. */
let restoreSession = true

export function setSession(user: FakeUser | null) {
  session = user
  restoreSession = true
}

export function keepAuthLoading() {
  restoreSession = false
}

const bucket = {
  upload: vi.fn(),
  getPublicUrl: vi.fn(),
  remove: vi.fn(),
}

export const supabase = {
  from: (table: string) => builder(table),
  rpc: vi.fn(),
  auth: {
    getUser: vi.fn(),
    signInWithPassword: vi.fn(),
    signUp: vi.fn(),
    signInWithOAuth: vi.fn(),
    signOut: vi.fn(),
    updateUser: vi.fn(),
    refreshSession: vi.fn(),
    onAuthStateChange: vi.fn(),
  },
  storage: { from: vi.fn(), bucket },
  functions: { invoke: vi.fn() },
}

export function resetFakeSupabase() {
  session = null
  restoreSession = true
  listeners.clear()
  handlers.clear()
  queries.length = 0

  const { auth, storage, functions } = supabase
  supabase.rpc.mockReset().mockResolvedValue({ data: [], error: null })
  auth.getUser.mockReset().mockImplementation(async () => ({ data: { user: session }, error: null }))
  auth.signInWithPassword.mockReset().mockResolvedValue({ data: {}, error: null })
  auth.signUp.mockReset().mockResolvedValue({ data: { user: fakeUser() }, error: null })
  auth.signInWithOAuth.mockReset().mockResolvedValue({ data: {}, error: null })
  auth.signOut.mockReset().mockResolvedValue({ error: null })
  auth.updateUser.mockReset().mockImplementation(async ({ data }: { data: Record<string, unknown> }) => ({
    data: { user: session ? { ...session, user_metadata: { ...session.user_metadata, ...data } } : null },
    error: null,
  }))
  auth.refreshSession.mockReset().mockResolvedValue({ data: {}, error: null })
  auth.onAuthStateChange.mockReset().mockImplementation((listener) => {
    listeners.add(listener)
    if (restoreSession) queueMicrotask(() => listener('INITIAL_SESSION', session ? { user: session } : null))
    return { data: { subscription: { unsubscribe: () => listeners.delete(listener) } } }
  })
  storage.from.mockReset().mockReturnValue(bucket)
  storage.bucket.upload.mockReset().mockResolvedValue({ error: null })
  storage.bucket.remove.mockReset().mockResolvedValue({ data: [], error: null })
  storage.bucket.getPublicUrl.mockReset().mockImplementation((path: string) => ({
    data: { publicUrl: `http://cdn.test/${path}` },
  }))
  functions.invoke.mockReset().mockResolvedValue({ data: null, error: null })
}
