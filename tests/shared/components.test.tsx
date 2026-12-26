import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { BottomNav } from '@shared/components/bottom-nav'
import { ConfirmButton } from '@shared/components/confirm-button'
import { GlucoseGeneralForm } from '@shared/components/glucose-general-form'
import { GoalsGeneralForm } from '@shared/components/goals-general-form'
import { Header } from '@shared/components/header'
import { HelpModal } from '@shared/components/help-modal'
import { InputArea } from '@shared/components/input-area'
import { InputAreaType } from '@shared/components/input-area/@types'
import { ProfileGeneralAvatar } from '@shared/components/profile-general-avatar'
import { ReturnArrow } from '@shared/components/return-arrow'
import { StepIndicator } from '@shared/components/step-indicator'
import { useAuth } from '@shared/hooks/use-auth'
import { bySelector } from '../support/dom'
import { fakeUser, supabase } from '../support/fake-supabase'
import { renderApp } from '../support/render'

const location = () => screen.getByTestId('location').textContent

describe('useAuth', () => {
  it('cannot be used outside the provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    function Orphan() {
      useAuth()
      return null
    }
    expect(() => render(<Orphan />)).toThrow('useAuth must be used within an AuthProvider')
  })
})

describe('navigation components', () => {
  it('bottom nav goes to each section and highlights the current one', async () => {
    renderApp(<BottomNav />, { path: '*', url: '/home' })
    await screen.findByRole('navigation')
    const [home, records, chat, community] = screen.getAllByRole('button')
    expect(home).toHaveClass('nav-item-active')

    for (const [button, path] of [[records, '/records'], [chat, '/chat'], [community, '/community'], [home, '/home']] as const) {
      await userEvent.click(button)
      expect(location()).toBe(path)
      expect(button).toHaveClass('nav-item-active')
    }
  })

  it('header shows the title and opens the profile', async () => {
    renderApp(<Header title="Bem-vindo," highlight="Ana" />, { user: fakeUser() })

    expect(await screen.findByRole('heading')).toHaveTextContent('Bem-vindo, Ana')
    await userEvent.click(screen.getByRole('button'))
    expect(location()).toBe('/profile')
  })

  it('header shows the avatar and can hide the profile button', async () => {
    const user = fakeUser({ avatar_url: 'me.png' })
    const { unmount } = renderApp(<Header />, { user })
    expect(await screen.findByAltText('Avatar')).toHaveAttribute('src', 'me.png')
    unmount()

    renderApp(<Header highlight="Só título" showProfileButton={false} />, { user })
    await screen.findByRole('heading')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('return arrow goes back, or runs the given handler', async () => {
    const onClick = vi.fn()
    renderApp(<><ReturnArrow onClick={onClick} /><ReturnArrow /></>)
    const [custom, back] = await screen.findAllByRole('button')

    await userEvent.click(custom)
    expect(onClick).toHaveBeenCalled()
    expect(location()).toBe('/test')

    await userEvent.click(back)
    expect(location()).toBe('/previous')
  })

  it('confirm button prefers the handler over the URL', async () => {
    const onClick = vi.fn()
    renderApp(
      <>
        <ConfirmButton labelButton="handler" onClick={onClick} urlToNavigate="/no" />
        <ConfirmButton labelButton="url" urlToNavigate="/yes" />
        <ConfirmButton labelButton="nothing" />
        <ConfirmButton labelButton="off" disabled onClick={onClick} />
      </>,
      { path: '*', url: '/test' },
    )

    await userEvent.click(await screen.findByRole('button', { name: 'handler' }))
    await userEvent.click(screen.getByRole('button', { name: 'nothing' }))
    await userEvent.click(screen.getByRole('button', { name: 'off' }))
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(location()).toBe('/test')

    await userEvent.click(screen.getByRole('button', { name: 'url' }))
    expect(location()).toBe('/yes')
  })
})

describe('inputs', () => {
  it('password field can be revealed', async () => {
    render(<InputArea icon={null} type={InputAreaType.PASSWORD} placeholder="Senha" value="s3" onChange={() => {}} />)
    const input = screen.getByPlaceholderText('Senha')
    expect(input).toHaveAttribute('type', 'password')

    await userEvent.click(screen.getByRole('button'))
    expect(input).toHaveAttribute('type', 'text')
    await userEvent.click(screen.getByRole('button'))
    expect(input).toHaveAttribute('type', 'password')
  })

  it('date field applies the dd/mm/yyyy mask', async () => {
    const onChange = vi.fn()
    render(<InputArea icon={null} type={InputAreaType.DATE} value="" onChange={onChange} />)

    await userEvent.type(screen.getByPlaceholderText('Data de Nascimento'), '31122000')

    expect(onChange).toHaveBeenLastCalledWith('31/12/2000')
  })

  it('date field shows the placeholder it is given', () => {
    render(<InputArea icon={null} type={InputAreaType.DATE} placeholder="Data da consulta" value="" onChange={() => {}} />)

    expect(screen.getByPlaceholderText('Data da consulta')).toBeInTheDocument()
  })

  it('glucose form reports the number and when it was measured, ignoring negatives', () => {
    vi.useFakeTimers({ now: new Date('2026-03-10T12:00:00Z') })
    const onChange = vi.fn()
    render(<GlucoseGeneralForm value={{ value: 0, measuredAt: "" }} onChange={onChange} />)
    const input = screen.getByPlaceholderText('Glicemia atual em mg/dL')

    fireEvent.change(input, { target: { value: '-3' } })
    expect(onChange).not.toHaveBeenCalled()

    fireEvent.change(input, { target: { value: '123' } })
    expect(onChange).toHaveBeenCalledWith({ value: 123, measuredAt: '2026-03-10T12:00:00.000Z' })
  })

  it('goals form reports each bound, ignoring negatives', () => {
    const onChange = vi.fn()
    function Form() {
      const [value, setValue] = useState({ min: 0, max: 0 })
      return <GoalsGeneralForm value={value} onChange={(v) => { onChange(v); setValue(v as typeof value) }} />
    }
    render(<Form />)
    const min = screen.getByPlaceholderText('Meta mínima em mg/dL')
    const max = screen.getByPlaceholderText('Meta máxima em mg/dL')
    expect(min).toHaveValue(null)

    fireEvent.change(min, { target: { value: '70' } })
    fireEvent.change(max, { target: { value: '180' } })
    fireEvent.change(min, { target: { value: '-1' } })
    fireEvent.change(max, { target: { value: '-1' } })

    expect(onChange).toHaveBeenCalledTimes(2)
    expect(onChange).toHaveBeenLastCalledWith({ min: 70, max: 180 })
  })

  it('step indicator marks the completed steps', () => {
    const { container } = render(<StepIndicator totalSteps={4} currentStep={2} />)

    expect(container.querySelectorAll('.step-dot')).toHaveLength(4)
    expect(container.querySelectorAll('.step-dot.active')).toHaveLength(2)
    expect(container.querySelectorAll('.step-line')).toHaveLength(3)
  })
})

describe('HelpModal', () => {
  const sections = [
    { title: 'A', items: [{ label: 'um', desc: 'primeiro' }] },
    { title: 'B', items: [{ label: 'dois', desc: 'segundo' }] },
  ]

  it('renders nothing when closed', () => {
    const { container } = render(<HelpModal isOpen={false} onClose={() => {}} title="Guia" sections={sections} />)

    expect(container).toBeEmptyDOMElement()
  })

  it('closes after the animation, only once, and not on clicks inside the card', () => {
    vi.useFakeTimers()
    const onClose = vi.fn()
    render(<HelpModal isOpen onClose={onClose} title="Guia" sections={sections} />)
    expect(screen.getByText('segundo')).toBeInTheDocument()

    fireEvent.click(screen.getByText('primeiro'))
    fireEvent.click(screen.getByRole('button', { name: 'Fechar' }))
    fireEvent.click(screen.getByRole('button', { name: 'Fechar guia' }))
    expect(onClose).not.toHaveBeenCalled()

    act(() => void vi.advanceTimersByTime(300))
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})

describe('profile avatar', () => {
  const file = new File(['x'], 'a.png', { type: 'image/png' })
  const picker = () => bySelector<HTMLInputElement>('input[type="file"]')

  it('opens the file picker from the camera button', async () => {
    renderApp(<ProfileGeneralAvatar />)
    const button = await screen.findByRole('button')
    const click = vi.spyOn(picker(), 'click')

    await userEvent.click(button)

    expect(click).toHaveBeenCalled()
  })

  it('previews the chosen file and hands it to the parent', async () => {
    const onFileSelect = vi.fn()
    renderApp(<ProfileGeneralAvatar onFileSelect={onFileSelect} />, { user: fakeUser({ avatar_url: 'old.png' }) })
    expect(await screen.findByAltText('Avatar')).toHaveAttribute('src', 'old.png')

    await userEvent.upload(picker(), file)

    expect(screen.getByAltText('Avatar')).toHaveAttribute('src', 'blob:preview')
    expect(onFileSelect).toHaveBeenCalledWith(file)
    expect(supabase.storage.bucket.upload).not.toHaveBeenCalled()
  })

  it('uploads directly when there is no parent handler', async () => {
    renderApp(<ProfileGeneralAvatar />, { user: fakeUser() })
    await screen.findByRole('button')

    await userEvent.upload(picker(), file)

    expect(supabase.storage.bucket.upload).toHaveBeenCalled()
  })

  it('ignores a cancelled selection', async () => {
    renderApp(<ProfileGeneralAvatar />)
    await screen.findByRole('button')

    fireEvent.change(picker(), { target: { files: [] } })

    expect(screen.queryByAltText('Avatar')).not.toBeInTheDocument()
  })
})
