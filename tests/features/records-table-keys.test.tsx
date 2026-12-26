import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { RecordsTable } from '@features/records/components/records-table'

// React reports a missing key once per module instance, hence a file of its own.
it('renders the timeline rows without React key warnings', () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => {})
  render(
    <RecordsTable
      glucoseData={[{ id: 'g1', timestamp: new Date(2026, 2, 10, 8).toISOString(), value: 100, source: 'manual' }]}
      insulinData={[]}
      mealData={[]}
    />,
  )

  fireEvent.click(screen.getByRole('button', { name: 'Timeline de Registros' }))

  expect(error).not.toHaveBeenCalled()
})
