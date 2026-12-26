import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider } from '@shared/providers/auth-provider/auth-provider'
import { useAuth } from '@shared/hooks/use-auth'
import { emitAuth, fakeUser, keepAuthLoading, setSession, supabase, type FakeUser } from '../support/fake-supabase'

async function renderAuth(user: FakeUser | null = fakeUser()) {
  setSession(user)
  const view = renderHook(() => useAuth(), { wrapper: AuthProvider })
  await waitFor(() => expect(view.result.current.loading).toBe(false))
  return view
}

const photo = new File(['x'], 'me.photo.png', { type: 'image/png' })

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

describe('AuthProvider', () => {
  it('is loading until Supabase reports the session', () => {
    keepAuthLoading()

    const { result } = renderHook(() => useAuth(), { wrapper: AuthProvider })

    expect(result.current).toMatchObject({ loading: true, user: null })
  })

  it('follows session changes and unsubscribes on unmount', async () => {
    const { result, unmount } = await renderAuth(null)
    expect(result.current.user).toBeNull()

    act(() => emitAuth(fakeUser()))
    expect(result.current.user?.id).toBe('user-1')

    unmount()
    act(() => emitAuth(null))
    expect(result.current.user?.id).toBe('user-1')
  })

  it.each([
    [null, true],
    [{ message: 'bad' }, false],
  ])('reports e-mail sign-in with error %j as %s', async (error, expected) => {
    supabase.auth.signInWithPassword.mockResolvedValue({ data: {}, error })
    const { result } = await renderAuth(null)

    await act(async () => expect(await result.current.signInWithEmail('a@b.c', 'pw')).toBe(expected))

    expect(result.current.loading).toBe(false)
  })

  it('signs in with Google and signs out', async () => {
    const { result } = await renderAuth()

    await act(() => result.current.signInWithGoogle())
    await act(() => result.current.signOut())

    expect(supabase.auth.signInWithOAuth).toHaveBeenCalledWith({ provider: 'google' })
    expect(supabase.auth.signOut).toHaveBeenCalled()
    expect(result.current.user).toBeNull()
  })

  it('updates user metadata', async () => {
    const { result } = await renderAuth()

    await act(async () => expect(await result.current.updateUserMetadata({ name: 'Bia' })).toBe(true))

    expect(result.current.user?.user_metadata.name).toBe('Bia')
  })

  // PrivateRoute unmounts the page while `loading`, so a profile update must not raise it.
  it.each([
    ['metadata', (auth: ReturnType<typeof useAuth>) => auth.updateUserMetadata({ name: 'Bia' })],
    ['avatar', (auth: ReturnType<typeof useAuth>) => auth.updateUserAvatar(photo)],
  ])('is not loading while the %s is being saved', async (_case, save) => {
    supabase.auth.updateUser.mockReturnValue(new Promise(() => {}))
    const { result } = await renderAuth()

    await act(async () => void save(result.current))

    expect(result.current.loading).toBe(false)
  })

  it('keeps the user when the metadata update fails', async () => {
    supabase.auth.updateUser.mockResolvedValue({ data: { user: null }, error: { message: 'x' } })
    const { result } = await renderAuth()

    await act(async () => expect(await result.current.updateUserMetadata({ name: 'Bia' })).toBe(false))

    expect(result.current.user?.user_metadata.name).toBe('Ana Souza')
  })
})

describe('sign up', () => {
  const signUp = (result: { current: ReturnType<typeof useAuth> }, file?: File) =>
    result.current.signUpWithEmail('a@b.c', 'pw', 'Ana', '01/01/2000', file)

  it('creates the account with the profile data', async () => {
    const { result } = await renderAuth(null)

    await act(async () => expect(await signUp(result)).toBe(true))

    expect(supabase.auth.signUp).toHaveBeenCalledWith({
      email: 'a@b.c',
      password: 'pw',
      options: { data: { name: 'Ana', birthDate: '01/01/2000', avatar_url: null } },
    })
    expect(supabase.storage.bucket.upload).not.toHaveBeenCalled()
  })

  it('uploads the avatar under the user id and saves its URL', async () => {
    vi.spyOn(Date, 'now').mockReturnValue(1000)
    const { result } = await renderAuth()

    await act(async () => expect(await signUp(result, photo)).toBe(true))

    expect(supabase.storage.from).toHaveBeenCalledWith('avatars')
    expect(supabase.storage.bucket.upload).toHaveBeenCalledWith('user-1-1000.png', photo, { upsert: true })
    expect(result.current.user?.user_metadata.avatar_url).toBe('http://cdn.test/user-1-1000.png')
  })

  it('still succeeds when only the avatar upload fails', async () => {
    supabase.storage.bucket.upload.mockResolvedValue({ error: new Error('too big') })
    const { result } = await renderAuth(null)

    await act(async () => expect(await signUp(result, photo)).toBe(true))

    expect(supabase.auth.updateUser).not.toHaveBeenCalled()
  })

  it.each([
    ['is rejected', () => supabase.auth.signUp.mockResolvedValue({ data: { user: null }, error: { message: 'x' } })],
    ['throws', () => supabase.auth.signUp.mockRejectedValue(new Error('offline'))],
  ])('fails when the account creation %s', async (_case, arrange) => {
    arrange()
    const { result } = await renderAuth(null)

    await act(async () => expect(await signUp(result)).toBe(false))

    expect(result.current.loading).toBe(false)
  })
})

describe('avatar update', () => {
  async function update(result: { current: ReturnType<typeof useAuth> }) {
    let ok: boolean | undefined
    await act(async () => {
      ok = await result.current.updateUserAvatar(photo)
    })
    return ok
  }

  it('does nothing without a user', async () => {
    const { result } = await renderAuth(null)

    expect(await update(result)).toBe(false)
    expect(supabase.storage.bucket.upload).not.toHaveBeenCalled()
  })

  it('uploads a new file, saves its URL and refreshes the session', async () => {
    vi.spyOn(Date, 'now').mockReturnValue(1000)
    const { result } = await renderAuth()

    expect(await update(result)).toBe(true)

    expect(supabase.storage.bucket.upload).toHaveBeenCalledWith('user-1-1000.png', photo, { upsert: true })
    expect(result.current.user?.user_metadata.avatar_url).toBe('http://cdn.test/user-1-1000.png')
    expect(supabase.auth.refreshSession).toHaveBeenCalled()
  })

  const stored = (name: string) => `http://sb.test/storage/v1/object/public/avatars/${name}`

  it.each([
    ['user-1.png?t=5', 'user-1.png'],
    ['user-1-500.jpg', 'user-1-500.jpg'],
  ])('removes the previous file %s after the change', async (previous, removed) => {
    const { result } = await renderAuth(fakeUser({ avatar_url: stored(previous) }))

    expect(await update(result)).toBe(true)

    expect(supabase.storage.bucket.remove).toHaveBeenCalledExactlyOnceWith([removed])
  })

  it.each([
    ['there was none', undefined],
    ['it is a Google picture', 'https://lh3.googleusercontent.com/a/x'],
    ['it belongs to another user', stored('user-2.png')],
  ])('removes nothing when %s', async (_case, avatar_url) => {
    const { result } = await renderAuth(fakeUser({ avatar_url }))

    expect(await update(result)).toBe(true)

    expect(supabase.storage.bucket.remove).not.toHaveBeenCalled()
  })

  it.each([
    ['is refused', () => supabase.storage.bucket.remove.mockResolvedValue({ data: null, error: { message: 'x' } })],
    ['throws', () => supabase.storage.bucket.remove.mockRejectedValue(new Error('offline'))],
  ])('still succeeds when removing the previous file %s', async (_case, arrange) => {
    arrange()
    const { result } = await renderAuth(fakeUser({ avatar_url: stored('user-1.png') }))

    expect(await update(result)).toBe(true)

    expect(supabase.storage.bucket.remove).toHaveBeenCalled()
  })

  it('keeps the previous file when the change cannot be saved', async () => {
    supabase.auth.updateUser.mockResolvedValue({ data: { user: null }, error: { message: 'x' } })
    const { result } = await renderAuth(fakeUser({ avatar_url: stored('user-1.png') }))

    expect(await update(result)).toBe(false)

    expect(supabase.storage.bucket.remove).not.toHaveBeenCalled()
  })

  it.each([
    ['the upload', () => supabase.storage.bucket.upload.mockResolvedValue({ error: { message: 'x' } })],
    ['saving the URL', () => supabase.auth.updateUser.mockResolvedValue({ data: { user: null }, error: { message: 'x' } })],
  ])('reports failure of %s', async (_step, arrange) => {
    arrange()
    const { result } = await renderAuth()

    expect(await update(result)).toBe(false)
    expect(result.current.loading).toBe(false)
  })
})
