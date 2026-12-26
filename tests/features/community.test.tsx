import { useLayoutEffect } from 'react'
import { act, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { CommunityPage } from '@features/community/community-page'
import { useCommunity } from '@features/community/hooks/use-community'
import { FeaturedAds } from '@features/community/components/featured-ads'
import { useSwipeCarousel } from '@features/community/components/featured-ads/hooks/use-swipe-carousel'
import { NewPostPage } from '@features/community/components/new-post-page'
import { BadgeWithTooltip } from '@features/community/components/posts-list/components/badge-with-tooltip'
import { PostItem } from '@features/community/components/posts-list/components/post-item'
import { AchievementsPage } from '@features/community/components/achievements/achievements-page'
import { useAchievements } from '@features/community/components/achievements/hooks/use-achievements'
import { ACHIEVEMENTS } from '@features/community/components/achievements/@constants'
import type { Post } from '@features/community/@types'
import { bySelector } from '../support/dom'
import { argsOf, fakeUser, onTable, operationOf, queries, queriesFor, supabase } from '../support/fake-supabase'
import { renderApp, renderAppHook } from '../support/render'

const location = () => screen.getByTestId('location').textContent

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  vi.spyOn(console, 'log').mockImplementation(() => {})
})

const postRow = (over: Record<string, unknown> = {}) => ({
  id: 'p1', author_name: 'Maria Lima', author_avatar: null, created_at: new Date().toISOString(), content: 'Bom dia',
  likes_count: 2, comments_count: 1, is_liked_by_user: false, has_commented_by_user: false, author_badges: null, ...over,
})
const commentRow = (over: Record<string, unknown> = {}) => ({
  id: 'c1', author_name: 'João Silva', author_avatar: 'j.png', content: 'Oi!', created_at: new Date().toISOString(),
  likes_count: 0, is_liked_by_user: false, author_badges: null, ...over,
})

describe('community feed', () => {
  const action = (selector: string) => bySelector(selector, screen.getByRole('article'))
  const likeButton = () => action('.post-actions-left button:nth-child(1)')
  const commentsButton = () => action('.post-actions-left button:nth-child(2)')
  const replyButton = () => action('.post-actions > button')

  async function open() {
    renderApp(<CommunityPage />, { user: fakeUser({ full_name: 'Ana Souza' }) })
    await screen.findByRole('article')
  }

  beforeEach(() => {
    onTable('posts_feed', { data: [postRow()] })
    onTable('comments_feed', { data: [commentRow()] })
  })

  it('lists the posts', async () => {
    await open()

    expect(screen.getByText('Maria')).toBeInTheDocument()
    expect(screen.getByText('Bom dia')).toBeInTheDocument()
  })

  it('shows an empty state, also when the feed fails to load', async () => {
    onTable('posts_feed', { data: null, error: { message: 'x' } })
    renderApp(<CommunityPage />, { user: fakeUser() })

    expect(await screen.findByText('Nenhum post encontrado.')).toBeInTheDocument()
  })

  it('likes and unlikes a post optimistically', async () => {
    await open()

    await userEvent.click(likeButton())
    expect(likeButton()).toHaveTextContent('3')
    await userEvent.click(likeButton())
    expect(likeButton()).toHaveTextContent('2')

    expect(queriesFor('post_likes').map(operationOf)).toEqual(['insert', 'delete'])
  })

  it('reloads the feed when the like request throws', async () => {
    onTable('post_likes', () => {
      throw new Error('offline')
    })
    await open()

    await userEvent.click(likeButton())

    await waitFor(() => expect(queriesFor('posts_feed')).toHaveLength(2))
    await waitFor(() => expect(likeButton()).toHaveTextContent('2'))
  })

  it('loads comments once, on first opening', async () => {
    await open()

    await userEvent.click(commentsButton())
    expect(await screen.findByText('Oi!')).toBeInTheDocument()
    expect(screen.getByAltText('João')).toHaveAttribute('src', 'http://cdn.test/j.png')

    await userEvent.click(commentsButton())
    expect(screen.queryByText('Oi!')).not.toBeInTheDocument()
    await userEvent.click(commentsButton())

    expect(queriesFor('comments_feed')).toHaveLength(1)
  })

  it('survives a failure to load comments', async () => {
    onTable('comments_feed', { data: null, error: { message: 'x' } })
    await open()

    await userEvent.click(commentsButton())

    await waitFor(() => expect(console.error).toHaveBeenCalled())
    expect(screen.queryByText('Oi!')).not.toBeInTheDocument()
  })

  it('likes a comment', async () => {
    onTable('comment_likes', { error: null })
    await open()
    await userEvent.click(commentsButton())
    await screen.findByText('Oi!')

    await userEvent.click(bySelector('.comment-like-btn'))

    expect(bySelector('.comment-like-btn')).toHaveTextContent('1')
    expect(queriesFor('comment_likes').map(operationOf)).toEqual(['insert'])
  })

  it('unlikes a comment that was already liked', async () => {
    onTable('comments_feed', { data: [commentRow({ is_liked_by_user: true, likes_count: 1 })] })
    await open()
    await userEvent.click(commentsButton())
    await screen.findByText('Oi!')

    await userEvent.click(bySelector('.comment-like-btn'))

    expect(queriesFor('comment_likes').map(operationOf)).toEqual(['delete'])
  })

  it('undoes the like of a comment that cannot be saved', async () => {
    onTable('comment_likes', { error: { message: 'x' } })
    await open()
    await userEvent.click(commentsButton())
    await screen.findByText('Oi!')

    await userEvent.click(bySelector('.comment-like-btn'))

    await waitFor(() => expect(bySelector('.comment-like-btn')).not.toHaveClass('liked'))
  })

  it('posts a comment and replaces it with the stored version', async () => {
    await open()
    await userEvent.click(replyButton())

    await userEvent.type(screen.getByPlaceholderText('Escreva sua resposta...'), 'Força!')
    await userEvent.click(bySelector('.send-comment-btn'))

    expect(argsOf(queriesFor('comments')[0], 'insert')?.[0]).toMatchObject({ post_id: 'p1', content: 'Força!' })
    expect(await screen.findByText('Oi!')).toBeInTheDocument()
    expect(commentsButton()).toHaveTextContent('2')
    expect(screen.queryByPlaceholderText('Escreva sua resposta...')).not.toBeInTheDocument()
  })

  it('reloads the feed when a comment cannot be saved', async () => {
    onTable('comments', { error: { message: 'x' } })
    await open()
    await userEvent.click(replyButton())
    await userEvent.type(screen.getByPlaceholderText('Escreva sua resposta...'), 'Força!')

    await userEvent.click(bySelector('.send-comment-btn'))

    await waitFor(() => expect(queriesFor('posts_feed')).toHaveLength(2))
  })

  it('signs the pending comment with the name of the user', async () => {
    onTable('comments', () => new Promise(() => {}))
    renderApp(<CommunityPage />, { user: fakeUser() })
    await screen.findByRole('article')
    await userEvent.click(replyButton())
    await userEvent.type(screen.getByPlaceholderText('Escreva sua resposta...'), 'Força!')

    await userEvent.click(bySelector('.send-comment-btn'))

    expect(bySelector('.comment-author')).toHaveTextContent('Ana')
  })

  it('filters my posts and back', async () => {
    await open()

    await userEvent.click(bySelector('.list-my-posts-btn'))
    await waitFor(() => expect(argsOf(queriesFor('posts_feed')[1], 'eq')).toEqual(['user_id', 'user-1']))
    await screen.findByRole('article')
    await userEvent.click(bySelector('.list-my-posts-btn'))

    await waitFor(() => expect(queriesFor('posts_feed')).toHaveLength(3))
  })

  /** Holds the answer of the whole feed until `release`, while "my posts" answers at once. */
  async function withSlowWholeFeed() {
    let release = () => {}
    let slow = false
    onTable('posts_feed', async (query) => {
      const mine = argsOf(query, 'eq') !== undefined
      if (!mine && slow) await new Promise<void>((resolve) => (release = resolve))
      return { data: [postRow({ content: mine ? 'Meu post' : 'De todos' })] }
    })
    const result = {} as { current: ReturnType<typeof useCommunity> }
    function Probe() {
      const value = useCommunity()
      useLayoutEffect(() => void (result.current = value))
      return null
    }
    renderApp(<Probe />, { user: fakeUser() })
    await waitFor(() => expect(result.current?.posts).toHaveLength(1))
    slow = true
    const contents = () => result.current.posts.map((post) => post.content)
    return { result, contents, release: () => act(async () => release()) }
  }

  it('ignores a slow answer for the previous filter', async () => {
    const { result, contents, release } = await withSlowWholeFeed()

    act(() => result.current.toggleOnlyMyPosts())
    await waitFor(() => expect(contents()).toEqual(['Meu post']))
    act(() => result.current.toggleOnlyMyPosts())
    act(() => result.current.toggleOnlyMyPosts())
    await waitFor(() => expect(contents()).toEqual(['Meu post']))
    await release()

    expect(contents()).toEqual(['Meu post'])
    expect(result.current.loading).toBe(false)
  })

  it('reloads with the current filter when it changed while a post was being published', async () => {
    let publish = () => {}
    onTable('posts', () => new Promise((resolve) => (publish = () => resolve({}))))
    const { result, contents } = await withSlowWholeFeed()

    let publishing: Promise<void> | undefined
    act(() => void (publishing = result.current.createPost('x')))
    act(() => result.current.toggleOnlyMyPosts())
    await waitFor(() => expect(contents()).toEqual(['Meu post']))
    await act(async () => {
      publish()
      await publishing
    })

    expect(contents()).toEqual(['Meu post'])
  })

  it('publishes a new post and returns to the feed', async () => {
    await open()
    await userEvent.click(bySelector('.fab-add-post'))

    await userEvent.type(screen.getByPlaceholderText('Escreva sua publicação...'), 'Novidade')
    await userEvent.click(bySelector('.submit-post-btn'))

    expect(await screen.findByRole('article')).toBeInTheDocument()
    expect(argsOf(queriesFor('posts')[0], 'insert')?.[0]).toEqual({ content: 'Novidade', user_id: 'user-1' })
  })

  it('keeps the form when publishing fails, and can go back', async () => {
    onTable('posts', { error: { message: 'x' } })
    await open()
    await userEvent.click(bySelector('.fab-add-post'))
    await userEvent.type(screen.getByPlaceholderText('Escreva sua publicação...'), 'Novidade')

    await userEvent.click(bySelector('.submit-post-btn'))
    expect(screen.getByPlaceholderText('Escreva sua publicação...')).toHaveValue('Novidade')

    await userEvent.click(bySelector('.return-arrow-button'))
    expect(await screen.findByRole('article')).toBeInTheDocument()
  })

  it('opens the community guide', async () => {
    await open()

    await userEvent.click(screen.getByRole('button', { name: /Guia da Comunidade/ }))

    expect(screen.getByText('Bem-vindo à Comunidade')).toBeInTheDocument()
    await userEvent.click(bySelector('.close-btn'))
    await waitFor(() => expect(screen.queryByText('Bem-vindo à Comunidade')).not.toBeInTheDocument())
  })

  it('does nothing without a user', async () => {
    const { result } = renderAppHook(useCommunity)

    await act(async () => {
      await result.current.toggleLike('p1')
      await result.current.toggleCommentLike('p1', 'c1')
      await result.current.addComment('p1', 'x')
      await result.current.createPost('x')
      await result.current.toggleShowComments('p1')
    })

    expect(queries).toHaveLength(0)
  })
})

describe('new post', () => {
  it('composes from prompts and only submits text', async () => {
    const onSubmit = vi.fn()
    renderApp(<NewPostPage onBack={() => {}} onSubmit={onSubmit} />)
    const box = await screen.findByPlaceholderText('Escreva sua publicação...')
    const submit = bySelector<HTMLButtonElement>('.submit-post-btn')
    expect(submit).toBeDisabled()
    const [first, second] = [...document.querySelectorAll<HTMLElement>('.prompt-chip')]
    expect(document.querySelectorAll('.prompt-chip')).toHaveLength(5)

    await userEvent.click(first)
    await userEvent.click(second)
    const expected = `${first.textContent}  ${second.textContent} `
    expect(box).toHaveValue(expected)
    expect(screen.getByText(`${expected.length}/1000`)).toBeInTheDocument()

    await userEvent.click(submit)
    expect(onSubmit).toHaveBeenCalledWith(expected)
  })
})

describe('post item', () => {
  const badge = (title: string, description = '') => ({ icon: () => <svg />, color: '#000000', title, description })
  const post: Post = {
    id: 'p1', author: 'Maria', avatar: 'm.png', time: 'agora', content: 'x', likes: 1, commentsCount: 1,
    isLiked: true, hasCommented: true, isReplying: false, showComments: true,
    badges: [badge('B1', 'Desc 1'), badge('B2'), badge('B3'), badge('B4')],
    commentsList: [{ id: 'c1', author: 'João', avatar: '', content: 'oi', time: 'agora', likes: 2, isLiked: true, badges: [badge('C1')] }],
  }
  const handlers = () => ({
    onLike: vi.fn(), onReplyToggle: vi.fn(), onShowCommentsToggle: vi.fn(), onAddComment: vi.fn(), onCommentLike: vi.fn(),
  })

  it('shows three badges and toggles one tooltip at a time', async () => {
    render(<PostItem post={post} {...handlers()} />)
    const badges = document.querySelectorAll<HTMLElement>('.post-header .mini-badge')
    expect(badges).toHaveLength(3)
    expect(screen.getByText('+1')).toBeInTheDocument()

    await userEvent.click(badges[0])
    expect(screen.getByText('Desc 1')).toBeInTheDocument()
    await userEvent.click(badges[1])
    expect(screen.queryByText('Desc 1')).not.toBeInTheDocument()
    expect(screen.getByText('Conquista desbloqueada.')).toBeInTheDocument()
    await userEvent.click(badges[1])
    expect(screen.queryByText('B2')).not.toBeInTheDocument()

    await userEvent.click(bySelector('.comment-header .mini-badge'))
    expect(screen.getByText('C1')).toBeInTheDocument()
    await userEvent.click(screen.getByText('C1'))
    expect(screen.getByText('C1')).toBeInTheDocument()
    await userEvent.click(document.body)
    expect(screen.queryByText('C1')).not.toBeInTheDocument()
  })

  it('does nothing on a report yet and ignores blank replies', async () => {
    const spies = handlers()
    render(<PostItem post={{ ...post, isReplying: true }} {...spies} />)

    await userEvent.click(screen.getByTitle('Denunciar publicação'))
    await userEvent.click(screen.getByTitle('Denunciar comentário'))
    await userEvent.type(screen.getByRole('textbox'), '   ')

    for (const spy of Object.values(spies)) expect(spy).not.toHaveBeenCalled()
    expect(bySelector<HTMLButtonElement>('.send-comment-btn')).toBeDisabled()
  })

  it('has a standalone badge', () => {
    render(<BadgeWithTooltip badge={badge('B')} isOpen={false} onToggle={() => {}} onClose={() => {}} />)

    expect(screen.queryByText('B')).not.toBeInTheDocument()
  })
})

describe('featured carousel', () => {
  const ads = [
    { id: '1', title: 'Loja A', oldPrice: '10', price: '5', phone: '999', image: 'a.png', gradient: 'red' },
    { id: '2', title: 'Loja B', price: '7', image: 'b.png', gradient: 'blue' },
  ]
  const card = () => bySelector('.featured-card')
  const swipe = (from: number, to: number) => {
    fireEvent.mouseDown(card(), { clientX: from })
    fireEvent.mouseMove(card(), { clientX: to })
    fireEvent.mouseUp(card(), { clientX: to })
  }

  beforeEach(async () => {
    vi.useFakeTimers()
    renderApp(<FeaturedAds ads={ads} />)
    await act(() => vi.advanceTimersByTimeAsync(0))
  })

  it('rotates every five seconds, starting with the support map', () => {
    expect(screen.getByText('Popular no Momento')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Locais de Apoio' })).toBeInTheDocument()

    act(() => void vi.advanceTimersByTime(5000))
    expect(screen.getByText('Loja A')).toBeInTheDocument()
    expect(screen.getByText('De: 10')).toBeInTheDocument()
    expect(screen.getByText('999')).toBeInTheDocument()

    act(() => void vi.advanceTimersByTime(5000))
    expect(screen.getByText('Loja B')).toBeInTheDocument()
    expect(screen.queryByText(/De:/)).not.toBeInTheDocument()

    act(() => void vi.advanceTimersByTime(5000))
    expect(screen.getByRole('heading', { name: 'Locais de Apoio' })).toBeInTheDocument()
  })

  it('swipes both ways, wrapping around', () => {
    swipe(100, 200)
    expect(screen.getByText('Loja B')).toBeInTheDocument()
    swipe(200, 100)
    expect(screen.getByRole('heading', { name: 'Locais de Apoio' })).toBeInTheDocument()
  })

  it('swipes by touch', () => {
    fireEvent.touchStart(card(), { touches: [{ clientX: 200 }] })
    fireEvent.touchMove(card(), { touches: [{ clientX: 100 }] })
    fireEvent.touchEnd(card(), { changedTouches: [{ clientX: 100 }] })

    expect(screen.getByText('Loja A')).toBeInTheDocument()
  })

  // After a tap, touch browsers replay it as mouse events for pages that only know the mouse.
  const tap = (element: Element) => {
    fireEvent.touchStart(element, { touches: [{ clientX: 100 }] })
    fireEvent.touchEnd(element, { changedTouches: [{ clientX: 100 }] })
    fireEvent.mouseMove(element, { clientX: 100 })
    fireEvent.mouseDown(element, { clientX: 100 })
    fireEvent.mouseUp(element, { clientX: 100 })
  }

  it('opens the map once on a touch tap', () => {
      const onClick = vi.fn()
    const { result } = renderHook(() => useSwipeCarousel({ onSwipeLeft: vi.fn(), onSwipeRight: vi.fn(), onClick }))
    render(<div data-testid="surface" {...result.current.bind} />)

    tap(screen.getByTestId('surface'))

    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('takes a mouse click again after a touch', () => {
    fireEvent.touchStart(card(), { touches: [{ clientX: 100 }] })
    fireEvent.touchEnd(card(), { changedTouches: [{ clientX: 200 }] })
    fireEvent.click(screen.getByRole('button', { name: 'Slide 1' }))
    act(() => void vi.advanceTimersByTime(1000))

    swipe(100, 100)

    expect(location()).toBe('/community/support-location')
  })

  it('opens the map on a tap, not on a drag, a dot or an ad', () => {
    swipe(100, 120)
    expect(location()).toBe('/test')

    fireEvent.click(screen.getByRole('button', { name: 'Slide 2' }))
    swipe(100, 100)
    expect(location()).toBe('/test')

    fireEvent.click(screen.getByRole('button', { name: 'Slide 1' }))
    fireEvent.mouseDown(screen.getByRole('button', { name: 'Slide 1' }), { clientX: 1 })
    fireEvent.mouseUp(screen.getByRole('button', { name: 'Slide 1' }), { clientX: 1 })
    fireEvent.mouseLeave(card())
    expect(location()).toBe('/test')

    swipe(100, 100)
    expect(location()).toBe('/community/support-location')
  })
})

describe('achievements', () => {
  const unlockable = ACHIEVEMENTS.slice(0, 4)
  const locked = ACHIEVEMENTS[4]
  const ids = unlockable.map((a) => a.id)
  const progressRows = (unlocked: string[] = ids) => ACHIEVEMENTS.map(({ id }) => ({
    achievement_id: id, progress: unlocked.includes(id) ? 7 : 3, goal: 7, is_unlocked: unlocked.includes(id),
  }))
  const cardOf = (title: string) => screen.getByRole('heading', { name: title }).closest<HTMLElement>('.achievement-card')!
  const toggle = (title: string) => within(cardOf(title)).getByRole('button')
  const titled = (id: string) => cardOf(ACHIEVEMENTS.find((a) => a.id === id)!.title)
  const saves = () => supabase.rpc.mock.calls.filter(([name]) => name === 'set_shown_badges')
  const persisted = () => saves().at(-1)?.[1].badge_ids
  const answer = { data: null, error: null }
  const refused = { data: null, error: { message: 'x' } }

  /** Answers the progress query with `rows` and each save with the next of `saving`. */
  function givenDatabase(rows = progressRows(), saving: (() => unknown)[] = []) {
    supabase.rpc.mockImplementation((name: string) => {
      if (name !== 'set_shown_badges') return Promise.resolve({ data: rows, error: null })
      return saving.shift()?.() ?? Promise.resolve(answer)
    })
  }

  beforeEach(() => {
    givenDatabase()
  })

  async function open(shown: string[] = [], metadata: Record<string, unknown> = {}) {
    onTable('profiles', { data: { badges: shown } })
    renderApp(<AchievementsPage />, { user: fakeUser(metadata) })
    await screen.findByRole('heading', { name: 'Conquistas Disponíveis' })
  }

  it('separates unlocked from locked as the database answers, in the time zone of the device', async () => {
    await open()

    expect(supabase.rpc).toHaveBeenCalledWith('get_achievements', { time_zone: 'America/Sao_Paulo' })
    expect(within(cardOf(unlockable[0].title)).getByText('7/7')).toBeInTheDocument()
    expect(within(cardOf(locked.title)).getByText('3/7')).toBeInTheDocument()
    expect(cardOf(locked.title)).toHaveClass('locked')
    expect(screen.getByText('Exibidos no Perfil (0/3)')).toBeInTheDocument()
    expect(document.querySelectorAll('.achievement-card')).toHaveLength(14)
    expect(document.querySelectorAll('.achievement-card:not(.locked)')).toHaveLength(ids.length)
  })

  it('ignores the badges the user writes in the metadata', async () => {
    givenDatabase(progressRows([]))
    await open([], { unlocked_badges: ACHIEVEMENTS.map((a) => a.id) })

    expect(document.querySelectorAll('.achievement-card:not(.locked)')).toHaveLength(0)
  })

  it('tells which ones the team grants, without a progress bar', async () => {
    givenDatabase(progressRows(['medical-partner']))
    await open()

    expect(titled('medical-partner')).not.toHaveClass('locked')
    expect(titled('mentor')).toHaveClass('locked')
    expect(screen.getAllByText('Concedida pela equipe TiaBete')).toHaveLength(5)
    expect(within(titled('medical-partner')).queryByText('7/7')).not.toBeInTheDocument()
  })

  it('equips up to three, persisting the choice', async () => {
    await open()

    for (const a of unlockable) await userEvent.click(toggle(a.title))

    expect(screen.getByText('Exibidos no Perfil (3/3)')).toBeInTheDocument()
    expect(persisted()).toEqual(ids.slice(0, 3))
    expect(cardOf(unlockable[3].title)).not.toHaveClass('active')
  })

  it('unequips from the card or from the profile slot, and ignores locked ones', async () => {
    await open(ids.slice(0, 2))

    await userEvent.click(cardOf(locked.title))
    expect(saves()).toHaveLength(0)

    await userEvent.click(toggle(unlockable[0].title))
    expect(persisted()).toEqual([ids[1]])
    await userEvent.click(bySelector('.equipped-badge'))
    expect(persisted()).toEqual([])
    expect(document.querySelectorAll('.empty-slot')).toHaveLength(3)
  })

  it('gives no slot to an unknown badge, and reads none from the metadata', async () => {
    await open(['unknown', ...ids.slice(0, 3)], { equipped_badges: [locked.id] })

    expect(screen.getByText('Exibidos no Perfil (3/3)')).toBeInTheDocument()
    expect(cardOf(locked.title)).not.toHaveClass('active')
    expect(document.querySelectorAll('.equipped-badge')).toHaveLength(3)
  })

  it.each([
    ['is refused', () => Promise.resolve(refused)],
    ['fails', () => Promise.reject(new Error('offline'))],
  ])('restores the previous choice and says so when saving it %s', async (_case, outcome) => {
    givenDatabase(progressRows(), [outcome])
    await open([ids[1]])

    await userEvent.click(toggle(unlockable[0].title))

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível salvar sua escolha')
    expect(cardOf(unlockable[0].title)).not.toHaveClass('active')
    expect(cardOf(unlockable[1].title)).toHaveClass('active')
    expect(screen.getByText('Exibidos no Perfil (1/3)')).toBeInTheDocument()

    await userEvent.click(toggle(unlockable[0].title))

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(persisted()).toEqual([ids[0], ids[1]])
  })

  it('waits for a choice to be saved before taking another', async () => {
    let finish = (_: unknown) => {}
    givenDatabase(progressRows(), [() => new Promise((resolve) => (finish = resolve))])
    await open()

    await userEvent.click(toggle(unlockable[0].title))
    await userEvent.click(toggle(unlockable[1].title))

    expect(saves()).toHaveLength(1)
    expect(cardOf(unlockable[1].title)).not.toHaveClass('active')

    await act(async () => finish(answer))
    await userEvent.click(toggle(unlockable[1].title))

    expect(persisted()).toEqual(ids.slice(0, 2))
  })

  it.each([
    ['the database refuses', () => supabase.rpc.mockResolvedValue(refused)],
    ['the choice cannot be read', () => onTable('profiles', { error: { message: 'x' } })],
    ['an achievement has no answer', () => supabase.rpc.mockResolvedValue({ data: progressRows().slice(1), error: null })],
    ['the user cannot be read', () => supabase.auth.getUser.mockResolvedValue({ data: { user: null }, error: {} })],
    ['the request fails', () => supabase.auth.getUser.mockRejectedValue(new Error('x'))],
  ])('shows an error instead of zeroed progress when %s', async (_case, arrange) => {
    arrange()
    renderApp(<AchievementsPage />, { user: fakeUser() })

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar suas conquistas')
    expect(document.querySelectorAll('.achievement-card')).toHaveLength(0)
  })

  it('stops loading without a user', async () => {
    const { result } = renderAppHook(useAchievements)

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(supabase.rpc).not.toHaveBeenCalled()
  })

  it('describes every tier', () => {
    const { result } = renderAppHook(useAchievements)
    const tiers = ['IRON', 'BRONZE', 'SILVER', 'GOLD', 'PLATINUM', 'DIAMOND', 'MASTER', 'UNIQUE', 'NONE'] as const

    const colors = tiers.map((t) => result.current.getTierColor(t as never))

    expect(new Set(colors).size).toBe(tiers.length)
    expect(result.current.getTierLabel('UNIQUE')).toBe('Especial')
    expect(result.current.getTierLabel('GOLD')).toBe('GOLD')
  })
})
