import { describe, expect, it } from 'vitest'
import { describeReading, parseSensorTimestamp } from '../../src/features/home/domain/describe-reading'

const now = new Date(2026, 2, 10, 14, 30).getTime()
const minutesAgo = (minutes: number) => new Date(now - minutes * 60_000).toISOString()

describe('describeReading', () => {
  it('tells the origin and the time of a recent reading', () => {
    expect(describeReading({ source: 'sensor', measuredAt: minutesAgo(15) }, now)).toEqual({ text: 'Sensor, hoje às 14:15', stale: false })
  })

  it('marks a reading older than fifteen minutes as stale', () => {
    expect(describeReading({ source: 'manual', measuredAt: minutesAgo(16) }, now).stale).toBe(true)
  })

  it('shows the day of a reading that is not from today', () => {
    expect(describeReading({ source: 'manual', measuredAt: minutesAgo(24 * 60) }, now).text).toBe('Informado por você, 09/03 às 14:30')
  })

  it.each([undefined, 'not a date'])('treats a reading without a usable time (%s) as stale', (measuredAt) => {
    expect(describeReading({ source: 'sensor', measuredAt }, now)).toEqual({ text: 'Sensor, horário desconhecido', stale: true })
  })
})

describe('parseSensorTimestamp', () => {
  it('reads the LibreLinkUp format as UTC', () => {
    expect(parseSensorTimestamp('3/10/2026 5:05:00 PM')).toBe('2026-03-10T17:05:00.000Z')
  })

  it.each([undefined, 42, 't'])('ignores %s', (value) => {
    expect(parseSensorTimestamp(value)).toBeUndefined()
  })
})
