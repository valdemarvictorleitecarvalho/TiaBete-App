import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ChatbotPage } from '@features/chatbot/chatbot-page'
import { quickSuggestions } from '@features/chatbot/@constants'
import { ChatMessages } from '@features/chatbot/components/chat-messages'
import { isSafeMDToChatRender } from '@features/chatbot/utils'
import { sendMessage } from '@features/chatbot/services/chat-api'
import { ProfilePage } from '@features/profile/profile-page'
import { fakeUser, supabase } from '../support/fake-supabase'
import { renderApp } from '../support/render'

const location = () => screen.getByTestId('location').textContent
const reply = (answer: string, ok = true) => vi.mocked(fetch).mockResolvedValue({ ok, json: async () => ({ answer }) } as Response)

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

describe('chat API', () => {
  it('posts the question and returns the answer', async () => {
    reply('resposta')

    await expect(sendMessage('pergunta')).resolves.toBe('resposta')
    expect(fetch).toHaveBeenCalledWith('http://chat.test/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: 'pergunta' }),
    })
  })

  it('fails on an HTTP error', async () => {
    reply('', false)

    await expect(sendMessage('x')).rejects.toThrow('Erro ao comunicar com o servidor')
  })
})

describe('chat page', () => {
  const box = () => screen.getByPlaceholderText('Pergunte-me...')
  const send = () => screen.getByTitle('Enviar')
  const settle = (ms = 0) => act(() => vi.advanceTimersByTimeAsync(ms))
  const write = (value: string) => fireEvent.change(box(), { target: { value } })

  async function open() {
    vi.useFakeTimers()
    renderApp(<ChatbotPage />, { user: fakeUser() })
    await settle()
  }

  it('starts with suggestions; choosing one asks it', async () => {
    reply('Depende.')
    await open()

    fireEvent.click(screen.getByRole('button', { name: quickSuggestions[0] }))
    await settle(2000)

    expect(screen.getByText(quickSuggestions[0])).toBeInTheDocument()
    expect(screen.getByText('Depende.')).toBeInTheDocument()
  })

  it('types the answer progressively and locks the input meanwhile', async () => {
    reply('Beba **bastante** água [fonte](http://x.test) sempre.')
    await open()

    write('oi')
    fireEvent.click(send())
    expect(document.querySelector('.typing-dots')).toBeInTheDocument()
    expect(box()).toHaveValue('')
    await settle()

    expect(document.querySelector('.typing-dots')).not.toBeInTheDocument()
    expect(box()).toBeDisabled()
    expect(screen.queryByText(/sempre/)).not.toBeInTheDocument()

    await settle(5000)

    expect(screen.getByText('bastante').tagName).toBe('STRONG')
    expect(screen.getByRole('link', { name: 'fonte' })).toHaveAttribute('href', 'http://x.test')
    expect(screen.getByText(/sempre/)).toBeInTheDocument()
    expect(box()).toBeEnabled()
  })

  it('sends with Enter, keeps Shift+Enter for a new line and ignores blanks', async () => {
    reply('ok')
    await open()

    write('   ')
    fireEvent.keyDown(box(), { key: 'Enter' })
    expect(send()).toBeDisabled()
    write('oi')
    fireEvent.keyDown(box(), { key: 'Enter', shiftKey: true })
    expect(fetch).not.toHaveBeenCalled()

    fireEvent.keyDown(box(), { key: 'Enter' })
    fireEvent.keyDown(box(), { key: 'Enter' })
    await settle(1000)

    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it('scrolls to the end when the conversation changes, not while the next question is typed', async () => {
    reply('ok')
    await open()
    const scroll = vi.mocked(Element.prototype.scrollIntoView)
    scroll.mockClear()

    write('oi')
    fireEvent.click(send())
    await settle(1000)
    expect(scroll).toHaveBeenCalled()

    scroll.mockClear()
    write('o')
    write('oi')
    expect(scroll).not.toHaveBeenCalled()
  })

  it('reports a connection failure in the conversation', async () => {
    reply('', false)
    await open()

    write('oi')
    fireEvent.click(send())
    await settle()

    expect(screen.getByText('Erro ao conectar com o assistente. Tente novamente.')).toBeInTheDocument()
    expect(box()).toBeEnabled()
  })

  it('renders history with the typing indicator', () => {
    render(<ChatMessages messages={[{ id: 1, text: '*a*', isBot: false }]} isTyping endRef={{ current: null }} />)

    expect(screen.getByText('*a*')).toBeInTheDocument()
    expect(document.querySelector('.typing-dots')).toBeInTheDocument()
  })

  it.each([
    ['plain text', true],
    ['```code```', true],
    ['```code', false],
    ['~~~', false],
    ['[a](http://x', false],
    ['[a]()', false],
    ['[a](http://x) fim', true],
    ['**bold', false],
    ['__bold', false],
    ['a <span', false],
    ['<a <b>', false],
    ['<br>', true],
    ['[a] [b](http://x', false],
    ['[[a](', false],
    ['intro\n[a](http://x\nmore text', false],
    ['[a](http://x)\n[b](  )', false],
    ['[a](\n)', false],
    ['[a](x](y', false],
    ['[a\nb](http://x', true],
    ['](http://x [', true],
    ['[a](http://x title', true],
    ['<', false],
    ['a < b > c < d', false],
    ['<a\nb>', true],
    ['a > b', true],
    ['<a> <b', false],
    ['<<br>', false],
  ])('considers "%s" safe to render: %s', (text, safe) => {
    expect(isSafeMDToChatRender(text)).toBe(safe)
  })
})

describe('profile page', () => {
  async function open(metadata: Record<string, unknown> = {}) {
    renderApp(<ProfilePage />, { user: fakeUser(metadata) })
    await screen.findByRole('heading', { name: 'Perfil' })
  }

  it('shows the first name, with or without photo', async () => {
    await open()
    expect(screen.getByText('Ana')).toBeInTheDocument()
    expect(screen.queryByAltText('avatar-my-profile')).not.toBeInTheDocument()
  })

  it('shows the photo', async () => {
    await open({ avatar_url: 'me.png' })

    expect(screen.getByAltText('avatar-my-profile')).toHaveAttribute('src', 'me.png')
  })

  it.each([
    ['Minhas Conquistas', '/profile/achievements'],
    ['Conexão do Sensor', '/config/sensor'],
    ['Metas de Glicemia', '/config/goals'],
    ['Despensa Inteligente', '/config/pantry'],
    ['Insulina/Carboidratos', '/config/insulin-ratio'],
    ['Rede de Apoio', '/config/support-network'],
    ['Conta e Segurança', '/config/profile'],
  ])('opens "%s"', async (label, path) => {
    await open()

    await userEvent.click(screen.getByRole('button', { name: label }))

    expect(location()).toBe(path)
  })

  it('logs out', async () => {
    await open()

    await userEvent.click(screen.getByRole('button', { name: 'Sair da Conta' }))

    expect(supabase.auth.signOut).toHaveBeenCalled()
    await waitFor(() => expect(location()).toBe('/'))
  })
})
