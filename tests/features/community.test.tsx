import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { CommunityPage } from '@features/community/community-page'
import { useCommunity } from '@features/community/hooks/use-community'
import { FeaturedAds } from '@features/community/components/featured-ads'
import { NewPostPage } from '@features/community/components/new-post-page'
import { BadgeWithTooltip } from '@features/community/components/posts-list/components/badge-with-tooltip'
import { PostItem } from '@features/community/components/posts-list/components/post-item'
import { AchievementsPage } from '@features/community/components/achievements/achievements-page'
import { useAchievements } from '@features/community/components/achievements/hooks/use-achievements'
import { MOCK_ACHIEVEMENTS } from '@features/community/components/achievements/@constants'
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
    expect(screen.getByAltText('João')).toHaveAttribute('src', 'j.png')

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

  // BUG: the previous state is read from inside a state updater, which React may run
  // later; the service then receives `false` and inserts again instead of deleting.
  it.fails('unlikes a comment that was already liked', async () => {
    onTable('comments_feed', { data: [commentRow({ is_liked_by_user: true, likes_count: 1 })] })
    await open()
    await userEvent.click(commentsButton())
    await screen.findByText('Oi!')

    await userEvent.click(bySelector('.comment-like-btn'))

    expect(queriesFor('comment_likes').map(operationOf)).toEqual(['delete'])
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

  // BUG: signup stores `name`, but the optimistic comment reads `full_name`.
  it.fails('signs the pending comment with the name of the user', async () => {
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
    await userEvent.click(bySelector('.tooltip-backdrop'))
    expect(screen.queryByText('C1')).not.toBeInTheDocument()
  })

  it('only logs reports and ignores blank replies', async () => {
    const spies = handlers()
    render(<PostItem post={{ ...post, isReplying: true }} {...spies} />)

    await userEvent.click(screen.getByTitle('Denunciar publicação'))
    await userEvent.click(screen.getByTitle('Denunciar comentário'))
    await userEvent.type(screen.getByRole('textbox'), '   ')

    expect(console.log).toHaveBeenCalledTimes(2)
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
  const unlockable = MOCK_ACHIEVEMENTS.slice(0, 4)
  const locked = MOCK_ACHIEVEMENTS[4]
  const ids = unlockable.map((a) => a.id)
  const user = (equipped: string[]) => fakeUser({ unlocked_badges: ids, equipped_badges: equipped })
  const cardOf = (title: string) => screen.getByRole('heading', { name: title }).closest<HTMLElement>('.achievement-card')!
  const persisted = () => supabase.auth.updateUser.mock.calls.at(-1)?.[0].data.equipped_badges

  async function open(equipped: string[] = []) {
    renderApp(<AchievementsPage />, { user: user(equipped) })
    await screen.findByRole('heading', { name: 'Conquistas Disponíveis' })
    await waitFor(() => expect(cardOf(unlockable[0].title)).not.toHaveClass('locked'))
  }

  it('separates unlocked from locked according to the account', async () => {
    await open()

    expect(cardOf(locked.title)).toHaveClass('locked')
    expect(screen.getByText('Exibidos no Perfil (0/3)')).toBeInTheDocument()
    expect(document.querySelectorAll('.achievement-card:not(.locked)')).toHaveLength(ids.length)
  })

  it('equips up to three, persisting the choice', async () => {
    await open()

    for (const a of unlockable) await userEvent.click(cardOf(a.title))

    expect(screen.getByText('Exibidos no Perfil (3/3)')).toBeInTheDocument()
    expect(persisted()).toEqual(ids.slice(0, 3))
    expect(cardOf(unlockable[3].title)).not.toHaveClass('active')
  })

  it('unequips from the card or from the profile slot, and ignores locked ones', async () => {
    await open(ids.slice(0, 2))

    await userEvent.click(cardOf(locked.title))
    expect(supabase.auth.updateUser).not.toHaveBeenCalled()

    await userEvent.click(cardOf(unlockable[0].title))
    expect(persisted()).toEqual([ids[1]])
    await userEvent.click(bySelector('.equipped-badge'))
    expect(persisted()).toEqual([])
    expect(document.querySelectorAll('.empty-slot')).toHaveLength(3)
  })

  it('keeps the choice on screen when it cannot be persisted', async () => {
    supabase.auth.updateUser.mockRejectedValue(new Error('offline'))
    await open()

    await userEvent.click(cardOf(unlockable[0].title))

    expect(cardOf(unlockable[0].title)).toHaveClass('active')
  })

  it.each([
    ['there is no user', null, () => {}],
    ['the user cannot be read', fakeUser(), () => supabase.auth.getUser.mockResolvedValue({ data: { user: null }, error: {} })],
    ['the request fails', fakeUser(), () => supabase.auth.getUser.mockRejectedValue(new Error('x'))],
  ])('stops loading when %s', async (_case, account, arrange) => {
    arrange()
    const { result } = renderAppHook(useAchievements, { user: account })

    await waitFor(() => expect(result.current.loading).toBe(false))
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
