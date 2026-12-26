import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { CustomTooltip } from '@features/records/components/meal-impact-chart/components/custom-tooltip'

const show = (insulinType: 'meal' | 'correction' | 'other') =>
  render(
    <CustomTooltip
      active
      label={new Date(2026, 2, 10, 12).getTime()}
      payload={[{ payload: { insulin: 4, insulinType } }] as never}
    />,
  )

describe('meal impact tooltip', () => {
  it.each([
    ['meal', 'Refeição'],
    ['correction', 'Correção'],
    ['other', 'Outro motivo'],
  ] as const)('names a dose logged as %s', (reason, text) => {
    show(reason)
    expect(screen.getByText(`Insulina (${text})`)).toBeInTheDocument()
  })
})
