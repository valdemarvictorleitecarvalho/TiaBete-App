import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { AchievementCard } from '@features/community/components/achievements/components/achievement-card'
import type { Achievement } from '@features/community/components/achievements/@types'
import { BadgeWithTooltip } from '@features/community/components/posts-list/components/badge-with-tooltip'
import { RecordControls } from '@features/records/components/record-controls'
import { RecordsTable } from '@features/records/components/records-table'
import { AddedFoodList } from '@features/register-meal/components/added-food-list'
import type { AddedFood } from '@features/register-meal/@types'
import { HelpModal } from '@shared/components/help-modal'
import { bySelector } from '../support/dom'

const Icon = () => null

describe('keyboard access', () => {
  const achievement = {
    id: 'a', title: 'Primeira', description: 'd', icon: Icon, tier: 'BRONZE',
    currentProgress: 1, maxProgress: 1, isUnlocked: true, isEquipped: false,
  } as unknown as Achievement

  it('toggles an unlocked achievement with Enter and Space, and says whether it is shown', async () => {
    const onToggle = vi.fn()
    render(<AchievementCard achievement={achievement} onToggle={onToggle} color="red" tierLabel="Bronze" index={0} />)
    const button = screen.getByRole('button', { name: 'Exibir Primeira no perfil' })
    expect(button).toHaveAttribute('aria-pressed', 'false')

    await userEvent.tab()
    expect(button).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard(' ')

    expect(onToggle).toHaveBeenCalledTimes(2)
  })

  it('offers nothing to press on a locked achievement', () => {
    render(<AchievementCard achievement={{ ...achievement, isUnlocked: false }} onToggle={() => {}} color="red" tierLabel="Bronze" index={0} />)

    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('opens a badge description with Enter and closes it with Escape', async () => {
    const onToggle = vi.fn()
    const onClose = vi.fn()
    const badge = { title: 'Mentor', description: 'd', color: 'red', icon: Icon } as never
    const { rerender } = render(<BadgeWithTooltip badge={badge} isOpen={false} onToggle={onToggle} onClose={onClose} />)

    await userEvent.tab()
    expect(screen.getByRole('button', { name: 'Mentor' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard('{Escape}')
    expect(onToggle).toHaveBeenCalledTimes(1)
    expect(onClose).not.toHaveBeenCalled()

    rerender(<BadgeWithTooltip badge={badge} isOpen onToggle={onToggle} onClose={onClose} />)
    await userEvent.keyboard('{Escape}')

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('changes the measure of an added food with Enter', async () => {
    const onCyclePortion = vi.fn()
    const food = {
      id: 'f', name: 'Arroz', image_url: '', grams: 50, stepGrams: 50, selectedPortionIndex: 0,
      portions: [{ id: 'p', label: '100 g', grams: 50, kind: 'GRAM' }],
    } as unknown as AddedFood
    render(<AddedFoodList foods={[food]} onUpdateQuantity={() => {}} totalCalories={0} onRegister={() => {}} onCyclePortion={onCyclePortion} loading={false} />, { wrapper: MemoryRouter })

    screen.getByRole('button', { name: 'Trocar medida, atual: 50 g' }).focus()
    await userEvent.keyboard('{Enter}')

    expect(onCyclePortion).toHaveBeenCalledWith('f')
  })

  it('opens the timeline with the keyboard', async () => {
    render(<RecordsTable glucoseData={[]} insulinData={[]} mealData={[]} />)
    const header = screen.getByRole('button', { name: 'Timeline de Registros' })

    await userEvent.tab()
    expect(header).toHaveFocus()
    await userEvent.keyboard('{Enter}')

    expect(header).toHaveAttribute('aria-expanded', 'true')
  })

  it('reaches the date field by its name', () => {
    render(<RecordControls period="1D" setPeriod={() => {}} date={new Date(2026, 2, 10)} setDate={() => {}} />)

    expect(screen.getByLabelText('Escolher data')).toBe(bySelector('input[type="date"]'))
  })

  it('does not let a pointer focus the date field, so no outline is left on it', () => {
    render(<RecordControls period="1D" setPeriod={() => {}} date={new Date(2026, 2, 10)} setDate={() => {}} />)

    const notPrevented = fireEvent.mouseDown(screen.getByLabelText('Escolher data'))

    expect(notPrevented).toBe(false)
  })

  it('closes the help with Escape, focused on it and giving the focus back afterwards', () => {
    vi.useFakeTimers()
    const onClose = vi.fn()
    const opener = document.body.appendChild(document.createElement('button'))
    opener.focus()
    const sections = [{ title: 'A', items: [{ label: 'um', desc: 'primeiro' }] }]
    const { rerender } = render(<HelpModal isOpen onClose={onClose} title="Guia" sections={sections} />)

    expect(screen.getByRole('dialog', { name: 'Guia' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Fechar' })).toHaveFocus()

    fireEvent.keyDown(document, { key: 'Escape' })
    act(() => void vi.advanceTimersByTime(300))
    expect(onClose).toHaveBeenCalledTimes(1)

    rerender(<HelpModal isOpen={false} onClose={onClose} title="Guia" sections={sections} />)
    expect(opener).toHaveFocus()
    opener.remove()
    vi.useRealTimers()
  })
})
