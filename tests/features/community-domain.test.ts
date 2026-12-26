import { describe, expect, it } from 'vitest'
import { toBadges } from '../../src/features/community/domain/badges'
import { getTierColor, getTierLabel } from '../../src/features/community/domain/tier'
import { getAchievementCatalog } from '../../src/features/community/services/achievement-catalog'

describe('tiers', () => {
  it.each([
    ['IRON', '#718096'],
    ['BRONZE', '#B7791F'],
    ['SILVER', '#A0AEC0'],
    ['GOLD', '#D69E2E'],
    ['PLATINUM', '#38B2AC'],
    ['DIAMOND', '#805AD5'],
    ['MASTER', '#E53E3E'],
    ['UNIQUE', '#02A0DB'],
    ['NONE', '#CBD5E0'],
  ])('paints %s with %s', (tier, color) => {
    expect(getTierColor(tier)).toBe(color)
  })

  it('renames only the unique tier', () => {
    expect(getTierLabel('UNIQUE')).toBe('Especial')
    expect(getTierLabel('GOLD')).toBe('GOLD')
  })
})

describe('toBadges', () => {
  const [first, second] = getAchievementCatalog()

  it('follows the order of the ids, looking them up in the given catalog', () => {
    expect(toBadges([second.id, first.id, 'unknown'], [first, second])).toEqual([
      { icon: second.icon, color: getTierColor(second.tier), title: second.title, description: second.description },
      { icon: first.icon, color: getTierColor(first.tier), title: first.title, description: first.description },
    ])
    expect(toBadges([second.id], [first])).toEqual([])
    expect(toBadges(null, [first])).toEqual([])
  })
})
