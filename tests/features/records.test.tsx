import { Capacitor } from '@capacitor/core'
import { Filesystem } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { cloneElement, type ReactElement } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { RecordsPage } from '@features/records/records-page'
import { useRecordsData } from '@features/records/hooks/use-records-data'
import { ClinicalMetrics } from '@features/records/components/clinical-metrics'
import { GlucoseHistoryChart } from '@features/records/components/glucose-history-chart'
import { HourlyHeatmap } from '@features/records/components/hourly-heatmap'
import { getCellBorder, getCellColor, useHourlyHeatmap } from '@features/records/components/hourly-heatmap/hooks/use-hourly-heatmap'
import { MealImpactChart } from '@features/records/components/meal-impact-chart'
import { useMealImpactData } from '@features/records/components/meal-impact-chart/hooks/use-meal-impact-data'
import { CustomTooltip } from '@features/records/components/meal-impact-chart/components/custom-tooltip'
import { normalizeDate } from '@features/records/components/meal-impact-chart/components/custom-tooltip/utils'
import { RecordControls } from '@features/records/components/record-controls'
import { RecordsTable } from '@features/records/components/records-table'
import { TirChart } from '@features/records/components/tir-chart'
import { renderCustomizedLabel } from '@features/records/components/tir-chart/components/render-customized-label'
import { exportRecordCSV } from '@features/records/scripts/export-record-csv'
import type { GlucoseEntry, InsulinEntry, MealEntry } from '@features/records/@types'
import { bySelector } from '../support/dom'
import { argsOf, fakeUser, onTable, queriesFor } from '../support/fake-supabase'
import { givenRecords, glucoseRow, insulinRow, mealItem, mealRow } from '../support/records'
import { renderApp, renderAppHook } from '../support/render'

// The native plugins only exist on a device: they are replaced here, so none of this ran on one.
vi.mock('@capacitor/core', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@capacitor/core')>()
  return { ...actual, Capacitor: { ...actual.Capacitor, isNativePlatform: vi.fn(() => false) } }
})
vi.mock('@capacitor/filesystem', () => ({
  Directory: { Cache: 'CACHE' },
  Encoding: { UTF8: 'utf8' },
  Filesystem: { writeFile: vi.fn() },
}))
vi.mock('@capacitor/share', () => ({ Share: { share: vi.fn() } }))

// jsdom has no layout: give the charts a fixed size so they draw.
vi.mock('recharts', async (importOriginal) => ({
  ...(await importOriginal<typeof import('recharts')>()),
  ResponsiveContainer: ({ children }: { children: ReactElement<{ width: number; height: number }> }) =>
    cloneElement(children, { width: 600, height: 300 }),
}))

const NOW = new Date(2026, 2, 10, 15, 0)
const at = (hour: number, minute = 0, day = 10) => new Date(2026, 2, day, hour, minute).toISOString()

const glucose = (value: number, timestamp = at(8), source: GlucoseEntry['source'] = 'sensor'): GlucoseEntry => ({
  id: `${value}-${timestamp}`, value, timestamp, source,
})
const insulin = (over: Partial<InsulinEntry> = {}): InsulinEntry => ({
  id: 'i1', timestamp: at(12), units: 6, type: 'rapid', reason: 'meal', ...over,
})
const meal = (over: Partial<MealEntry> = {}): MealEntry => ({
  id: 'm1', timestamp: at(12, 30), carbs: 40, protein: 10, fat: 5, fiber: 3, calories: 250, foods: [], ...over,
})

const date = (hour: number, minute = 0, day = 10) => new Date(2026, 2, day, hour, minute)

beforeEach(() => {
  vi.useFakeTimers({ now: NOW })
  vi.mocked(Capacitor.isNativePlatform).mockReset().mockReturnValue(false)
  vi.mocked(Filesystem.writeFile).mockReset().mockResolvedValue({ uri: 'file:///cache/export.csv' })
  vi.mocked(Share.share).mockReset().mockResolvedValue({})
  // A day of records, plus one reading on each of the two days before it.
  givenRecords({
    glucose: [
      glucoseRow(95, date(8, 0, 8)), glucoseRow(105, date(8, 0, 9)),
      glucoseRow(100, date(8)), glucoseRow(190, date(12)), glucoseRow(65, date(14)),
    ],
    insulin: [insulinRow(6, date(12, 10))],
    meals: [mealRow(date(12, 15))],
  })
})

const load = () => act(() => vi.advanceTimersByTimeAsync(0))

async function statsFor(values: number[]) {
  givenRecords({ glucose: values.map((value, i) => glucoseRow(value, date(0, i * 15))) })
  const view = renderAppHook(useRecordsData)
  await load()

  expect(view.result.current.rawData.map((r) => r.value)).toEqual(values)
  return view.result.current.stats!
}

describe('clinical statistics', () => {
  it('computes mean, deviation and variability', async () => {
    const stats = await statsFor([100, 140, 180, 220])

    expect(stats).toMatchObject({ averageGlucose: 160, stdDev: 45 })
    expect(stats.cv).toBeCloseTo(27.95, 2)
  })

  it.each([
    [53, 'veryLow'], [54, 'low'], [69, 'low'], [70, 'target'],
    [180, 'target'], [181, 'high'], [250, 'high'], [251, 'veryHigh'],
  ])('counts %i mg/dL as %s', async (value, range) => {
    const { tir } = await statsFor([value])

    expect(tir).toEqual({ veryLow: 0, low: 0, target: 0, high: 0, veryHigh: 0, [range]: 100 })
  })

  it('expresses time in range as percentages of the readings', async () => {
    const { tir } = await statsFor([50, 100, 110, 200])

    expect(tir).toEqual({ veryLow: 25, low: 0, target: 50, high: 25, veryHigh: 0 })
  })

  it('has no statistics before data arrives', () => {
    const { result } = renderAppHook(useRecordsData)

    expect(result.current).toMatchObject({ status: 'loading', stats: null, chartData: [] })
  })
})

describe('records period', () => {
  it('covers only the chosen day in daily view', async () => {
    const { result } = renderAppHook(useRecordsData)
    act(() => result.current.setSpecificDate(date(0, 0, 9)))
    await load()

    expect(result.current.rawData.map((r) => r.value)).toEqual([105])
    expect(result.current.insulinData).toEqual([])
    expect(result.current.chartData).toHaveLength(1)
  })

  it('attaches insulin and meals to the chart points less than 20 minutes away', async () => {
    const { result } = renderAppHook(useRecordsData)
    await load()

    expect(result.current.chartData.map((p) => [p.glucose, p.insulin, p.carbs])).toEqual([
      [100, undefined, undefined], [190, 6, 40], [65, undefined, undefined],
    ])
  })

  it('charts one point per reading over 7 days', async () => {
    const { result } = renderAppHook(useRecordsData)
    act(() => result.current.setPeriod('7D'))
    await load()

    expect(result.current.chartData).toHaveLength(5)
  })

  it('charts one daily average per day over 30 days', async () => {
    const { result } = renderAppHook(useRecordsData)
    act(() => result.current.setPeriod('30D'))
    await load()

    expect(result.current.chartData.map((p) => p.glucose)).toEqual([95, 105, 118])
  })

  it('groups the 30-day chart by local calendar day', async () => {
    givenRecords({ glucose: [glucoseRow(100, date(20, 0, 9)), glucoseRow(200, date(22, 0, 9))] })
    const { result } = renderAppHook(useRecordsData)
    act(() => result.current.setPeriod('30D'))
    await load()

    expect(result.current.chartData).toEqual([{ timestamp: date(0, 0, 9).getTime(), glucose: 150 }])
  })

  it('keeps the latest choice when an earlier one answers later', async () => {
    let answer = () => {}
    const late = new Promise<void>((resolve) => { answer = resolve })
    onTable('user_glucose', async (query) => {
      const isToday = queriesFor('user_glucose').indexOf(query) === 0
      if (isToday) await late
      return { data: query.ops.some((op) => op.method === 'range' && op.args[0] === 0) ? [glucoseRow(isToday ? 111 : 222, date(8))] : [] }
    })
    const { result } = renderAppHook(useRecordsData)

    act(() => result.current.setSpecificDate(date(0, 0, 9)))
    await load()
    await act(async () => answer())
    await load()

    expect(result.current.rawData.map((r) => r.value)).toEqual([222])
  })
})

describe('RecordsPage', () => {
  async function renderPage() {
    renderApp(<RecordsPage />, { user: fakeUser() })
    await act(() => vi.advanceTimersByTimeAsync(0))
  }

  it('registers one visit, leaving its time to the database', async () => {
    await renderPage()
    await load()

    expect(queriesFor('record_views').map((q) => argsOf(q, 'insert'))).toEqual([[{ user_id: 'user-1' }]])
  })

  it('opens even when the visit cannot be registered', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    onTable('record_views', { error: { message: 'x' } })
    await renderPage()
    await load()

    expect(screen.getByText('Glicose Média')).toBeInTheDocument()
    expect(log).toHaveBeenCalled()
  })

  it('shows metrics, charts and timeline once loaded', async () => {
    await renderPage()
    await load()

    for (const title of ['Glicose Média', 'Visão Geral (Hoje)', 'Leituras no alvo', 'Interação Alimentar', 'Timeline de Registros']) {
      expect(screen.getByText(title)).toBeInTheDocument()
    }
    expect(screen.getByRole('heading', { name: /Padrões de Horários/ })).toBeInTheDocument()
  })

  it('hides the daily-only sections in the overview', async () => {
    await renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Visão Geral' }))
    await load()

    expect(screen.getByText('Tendência do Período')).toBeInTheDocument()
    expect(screen.getByText('Padrões de Horários (7D)')).toBeInTheDocument()
    expect(screen.queryByText('Timeline de Registros')).not.toBeInTheDocument()
    expect(screen.queryByText('Interação Alimentar')).not.toBeInTheDocument()
  })

  const metric = (label: string) => screen.getByText(label).closest('.metric-card')!

  const openTimeline = () => {
    // React warns about the missing key on the row fragment.
    vi.spyOn(console, 'error').mockImplementation(() => {})
    fireEvent.click(screen.getByRole('button', { name: 'Timeline de Registros' }))
    return screen.getAllByRole('row').slice(1)
  }

  it('shows the records of the user, and only those', async () => {
    givenRecords({
      glucose: [glucoseRow(123, date(8))],
      insulin: [insulinRow(7, date(9))],
      meals: [mealRow(date(10), [mealItem('Tapioca', { total_carbs: 33 })])],
    })
    await renderPage()
    await load()

    expect(openTimeline().map((row) => row.textContent)).toEqual([
      '10/03 10:0033 gTapioca',
      '10/03 09:007 UIRápida (Refeição)',
      '10/03 08:00123 mg/dLGlicemia Manual',
    ])
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(document.body).not.toHaveTextContent('demonstração')
  })

  it('says it is loading, then that there is nothing in the period', async () => {
    let answer = () => {}
    const pending = new Promise<void>((resolve) => { answer = resolve })
    givenRecords({})
    onTable('meals', async () => {
      await pending
      return { data: [] }
    })
    await renderPage()
    expect(screen.getByRole('status')).toHaveTextContent('Carregando seus registros')

    await act(async () => answer())
    await load()

    expect(screen.getByRole('status')).toHaveTextContent('Nenhum registro neste período.')
    expect(screen.queryByText('Glicose Média')).not.toBeInTheDocument()
    expect(screen.queryByText('Timeline de Registros')).not.toBeInTheDocument()
  })

  it.each(['user_glucose', 'insulin_records', 'meals'])('shows an error and no metrics when %s fails', async (table) => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    onTable(table, { data: null, error: new Error('offline') })
    await renderPage()
    await load()

    expect(screen.getByRole('alert')).toHaveTextContent('Não foi possível carregar seus registros')
    expect(screen.queryByText('Glicose Média')).not.toBeInTheDocument()
    expect(screen.queryByText('Timeline de Registros')).not.toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('does not keep the previous period on screen when the next one fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    await renderPage()
    await load()
    onTable('meals', { data: null, error: new Error('offline') })

    fireEvent.click(screen.getByRole('button', { name: 'Visão Geral' }))
    expect(screen.queryByText('Glicose Média')).not.toBeInTheDocument()
    await load()

    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.queryByText('Glicose Média')).not.toBeInTheDocument()
  })

  it('averages insulin and lists it even without any glucose reading', async () => {
    givenRecords({ insulin: [insulinRow(10, date(9, 0, 5)), insulinRow(20, date(9))] })
    await renderPage()
    await load()
    expect(openTimeline()).toHaveLength(1)

    fireEvent.click(screen.getByRole('button', { name: 'Visão Geral' }))
    await load()

    expect(metric('Insulina Total')).toHaveTextContent('15UI/dia')
    expect(metric('Glicose Média')).toHaveTextContent('--')
    expect(screen.queryByText('Leituras no alvo')).not.toBeInTheDocument()
  })

  it('shows a dash for insulin, never a made-up value, when there is no dose', async () => {
    givenRecords({ meals: [mealRow(date(10))] })
    await renderPage()
    await load()

    expect(metric('Insulina Total')).toHaveTextContent('--')
    expect(metric('Insulina Total')).not.toHaveTextContent('29')
    expect(openTimeline()).toHaveLength(1)
  })

  const exportButton = () => screen.getByRole('button', { name: /Exportar/ })

  it('exports the records of the period on screen', async () => {
    const links = captureDownloads()
    await renderPage()
    await load()
    fireEvent.click(screen.getByRole('button', { name: 'Visão Geral' }))
    expect(exportButton()).toBeDisabled()
    await load()

    await act(async () => void fireEvent.click(exportButton()))

    expect(rowsOf(downloaded(links[0])).slice(1).map((row) => row.slice(0, 3))).toEqual([
      ['Glicose', '08/03/2026 08:00', '95'],
      ['Glicose', '09/03/2026 08:00', '105'],
      ['Glicose', '10/03/2026 08:00', '100'],
      ['Glicose', '10/03/2026 12:00', '190'],
      ['Glicose', '10/03/2026 14:00', '65'],
      ['Insulina', '10/03/2026 12:10', '6'],
      ['Refeição', '10/03/2026 12:15', '40'],
    ])
    expect(exportButton()).toBeEnabled()
  })

  it('cannot export a period without records', async () => {
    givenRecords({})
    await renderPage()
    await load()

    expect(exportButton()).toBeDisabled()
  })

  it('cannot export records that could not be read', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    onTable('meals', { data: null, error: new Error('offline') })
    await renderPage()
    await load()

    expect(exportButton()).toBeDisabled()
  })

  it('says when the native app could not export', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.mocked(Capacitor.isNativePlatform).mockReturnValue(true)
    vi.mocked(Share.share).mockRejectedValueOnce(new Error('no app to share with'))
    await renderPage()
    await load()

    await act(async () => void fireEvent.click(exportButton()))
    expect(screen.getByRole('alert')).toHaveTextContent('Não foi possível exportar')

    await act(async () => void fireEvent.click(exportButton()))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('has a guide that never suggests adjusting doses', async () => {
    await renderPage()
    fireEvent.click(screen.getByRole('button', { name: /Guia do Prontuário Digital/ }))

    expect(document.body).not.toHaveTextContent(/ajustes? seguros?|ajust\S* (de |das? )?doses?/i)
  })

  it('opens and closes the guide', async () => {
    await renderPage()
    fireEvent.click(screen.getByRole('button', { name: /Guia do Prontuário Digital/ }))
    expect(screen.getByText('O que é este prontuário?')).toBeInTheDocument()

    fireEvent.click(bySelector('.close-btn'))
    act(() => void vi.advanceTimersByTime(300))

    expect(screen.queryByText('O que é este prontuário?')).not.toBeInTheDocument()
  })
})

/** Reads CSV as a spreadsheet would: quoted cells may hold commas, quotes and line breaks. */
function parseCsv(text: string) {
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let quoted = false

  for (let i = 0; i < text.length; i++) {
    const char = text[i]
    if (quoted) {
      if (char !== '"') cell += char
      else if (text[i + 1] === '"') cell += text[++i]
      else quoted = false
    } else if (char === '"' && cell === '') quoted = true
    else if (char === ';' || char === '\n') {
      row.push(cell)
      cell = ''
      if (char === '\n') {
        rows.push(row)
        row = []
      }
    } else cell += char
  }
  return [...rows, [...row, cell]]
}

/** Captures the browser download, which is a click on a temporary link. */
function captureDownloads() {
  const links: HTMLAnchorElement[] = []
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
    links.push(this)
  })
  return links
}

const downloaded = (link: HTMLAnchorElement) => {
  const href = link.getAttribute('href')!
  expect(href.startsWith('data:text/csv;charset=utf-8,')).toBe(true)
  return decodeURIComponent(href.slice(href.indexOf(',') + 1))
}

/** As the app writes it: a byte order mark, so spreadsheets read the accents. */
const rowsOf = (csv: string) => {
  expect(csv.startsWith('\uFEFF')).toBe(true)
  return parseCsv(csv.slice(1))
}

describe('CSV export', () => {
  async function exportCsv(data: Parameters<typeof exportRecordCSV>[0]) {
    const links = captureDownloads()
    await exportRecordCSV(data)
    const href = links[0].getAttribute('href')!
    return { link: links[0], href, rows: rowsOf(downloaded(links[0])) }
  }

  it('writes a header and one line per glucose, insulin and meal record', async () => {
    const { rows, link } = await exportCsv({
      rawData: [glucose(100), glucose(90, at(9), 'manual')],
      insulinData: [insulin(), insulin({ type: 'basal', reason: 'other' }), insulin({ type: 'mixed', reason: 'correction' })],
      mealData: [meal({ description: 'Arroz branco, Feijão' })],
    })

    expect(rows).toEqual([
      ['Tipo', 'Data/Hora', 'Valor', 'Detalhes'],
      ['Glicose', '10/03/2026 08:00', '100', 'Sensor'],
      ['Glicose', '10/03/2026 09:00', '90', 'Manual'],
      ['Insulina', '10/03/2026 12:00', '6', 'Rápida (Refeição)'],
      ['Insulina', '10/03/2026 12:00', '6', 'Basal (Outro)'],
      ['Insulina', '10/03/2026 12:00', '6', 'Mista (Correção)'],
      ['Refeição', '10/03/2026 12:30', '40', 'Arroz branco, Feijão'],
    ])
    expect(link.getAttribute('download')).toBe('prontuario_2026-03-10_15-00-00.csv')
    expect(link).not.toBeInTheDocument()
    expect(Filesystem.writeFile).not.toHaveBeenCalled()
  })

  it('writes decimals with a comma, so a pt-BR spreadsheet reads numbers', async () => {
    const { rows, href } = await exportCsv({
      rawData: [glucose(100.5)],
      insulinData: [insulin({ units: 6.5 })],
      mealData: [meal({ carbs: 40.3, description: 'Suco 1.5 L' })],
    })

    expect(rows.slice(1).map((row) => row[2])).toEqual(['100,5', '6,5', '40,3'])
    expect(rows[3][3]).toBe('Suco 1.5 L')
    // Semicolon between columns, as a pt-BR spreadsheet expects, so the comma needs no quotes.
    expect(decodeURIComponent(href)).toContain(';6,5;')
  })

  it('writes only the header without data', async () => {
    const { rows } = await exportCsv({ rawData: [], insulinData: [], mealData: [] })

    expect(rows).toEqual([['Tipo', 'Data/Hora', 'Valor', 'Detalhes']])
  })

  it('keeps four columns and the exact text of any cell', async () => {
    const description = 'Arroz; "feijão", #2\r\npão\nàs 100%'
    const { rows, href } = await exportCsv({ rawData: [], insulinData: [], mealData: [meal({ description })] })

    expect(rows.map((row) => row.length)).toEqual([4, 4])
    expect(rows[1][3]).toBe(description)
    // The browser cuts a data link at the first "#".
    expect(href).not.toContain('#')
  })

  describe('in the native app', () => {
    beforeEach(() => {
      vi.mocked(Capacitor.isNativePlatform).mockReturnValue(true)
    })

    it('writes the file to the cache and offers it to other apps', async () => {
      const links = captureDownloads()

      await exportRecordCSV({ rawData: [glucose(100)], insulinData: [], mealData: [] })

      const [[file]] = vi.mocked(Filesystem.writeFile).mock.calls
      expect(file).toMatchObject({ path: 'prontuario_2026-03-10_15-00-00.csv', directory: 'CACHE', encoding: 'utf8' })
      expect(rowsOf(file.data as string)[1]).toEqual(['Glicose', '10/03/2026 08:00', '100', 'Sensor'])
      expect(Share.share).toHaveBeenCalledWith(expect.objectContaining({ files: ['file:///cache/export.csv'] }))
      expect(links).toEqual([])
    })

    it.each(['Share canceled', 'Share cancelled'])('accepts that the user gave up (%s)', async (message) => {
      vi.mocked(Share.share).mockRejectedValue(new Error(message))

      await expect(exportRecordCSV({ rawData: [], insulinData: [], mealData: [] })).resolves.toBeUndefined()
    })

    it.each([
      ['writing', () => vi.mocked(Filesystem.writeFile).mockRejectedValue(new Error('disk full'))],
      ['sharing', () => vi.mocked(Share.share).mockRejectedValue(new Error('disk full'))],
    ])('fails when %s the file fails', async (_step, breakIt) => {
      breakIt()

      await expect(exportRecordCSV({ rawData: [], insulinData: [], mealData: [] })).rejects.toThrow('disk full')
    })
  })
})

describe('ClinicalMetrics', () => {
  const stats = {
    averageGlucose: 150, stdDev: 30, cv: 35, totalInsulinAvg: 40,
    tir: { veryLow: 0, low: 0, target: 100, high: 0, veryHigh: 0 },
  }

  it('shows the given statistics, without an estimated A1c', () => {
    const { container } = render(<ClinicalMetrics stats={stats} />)

    for (const text of ['150', '35%', '40']) expect(screen.getByText(text)).toBeInTheDocument()
    expect(container).toHaveTextContent('média dos dias com registro')
    expect(container).not.toHaveTextContent('GMI')
  })

  it('shows dashes for what cannot be calculated', () => {
    render(<ClinicalMetrics stats={{ averageGlucose: null, stdDev: null, cv: null, totalInsulinAvg: null, tir: null }} />)

    expect(screen.getAllByText('--')).toHaveLength(3)
  })

  it.each([
    [35, 'rgb(16, 185, 129)'],
    [36, 'rgb(16, 185, 129)'],
    [37, 'rgb(245, 158, 11)'],
  ])('colours a variability of %i%% as %s', (cv, color) => {
    render(<ClinicalMetrics stats={{ ...stats, cv }} />)

    expect(screen.getByText(`${cv}%`).style.color).toBe(color)
  })

  it('judges the variability before rounding it for display', () => {
    render(<ClinicalMetrics stats={{ ...stats, cv: 36.4 }} />)

    expect(screen.getByText('36%').style.color).toBe('rgb(245, 158, 11)')
  })
})

describe('charts', () => {
  const points = [{ timestamp: Date.parse(at(8)), glucose: 100 }, { timestamp: Date.parse(at(9)), glucose: 190 }]

  it('history chart is titled by period and formats its axes', () => {
    const { container, rerender } = render(<GlucoseHistoryChart data={points} period="1D" />)
    expect(screen.getByText('Visão Geral (Hoje)')).toBeInTheDocument()
    expect(container).toHaveTextContent('08:00')
    expect(container).toHaveTextContent('mg/dL')

    rerender(<GlucoseHistoryChart data={points} period="7D" />)
    expect(screen.getByText('Tendência do Período')).toBeInTheDocument()
    expect(container).toHaveTextContent('10/03')

    rerender(<GlucoseHistoryChart data={[]} period="7D" />)
    expect(container).toBeEmptyDOMElement()
  })

  it('history chart describes the hovered point', async () => {
    vi.useRealTimers()
    const { container } = render(<GlucoseHistoryChart data={points} period="1D" />)

    const wrapper = bySelector('.recharts-wrapper')
    wrapper.getBoundingClientRect = () => new DOMRect(0, 0, 600, 300)
    Object.defineProperties(wrapper, { offsetWidth: { value: 600 }, offsetHeight: { value: 300 } })

    fireEvent.mouseMove(wrapper, { clientX: 75, clientY: 100 })

    await waitFor(() => expect(container).toHaveTextContent('10/03 08:00'))
    expect(container).toHaveTextContent('100 mg/dL')
  })

  it('history chart names the chosen day when it is not today', () => {
    render(<GlucoseHistoryChart data={[{ timestamp: Date.parse(at(8, 0, 2)), glucose: 100 }]} period="1D" />)

    expect(screen.getByRole('heading')).toHaveTextContent('Visão Geral (02/03)')
  })

  it('time-in-range chart only has slices for ranges with readings', () => {
    const { container } = render(<TirChart tir={{ veryLow: 10, low: 10, target: 80, high: 0, veryHigh: 0 }} />)
    act(() => void vi.advanceTimersByTime(3000))

    expect(container).toHaveTextContent('Abaixo')
    expect(container).toHaveTextContent('Meta')
    expect(container).not.toHaveTextContent('Acima')
  })

  it('labels slices from 5% up, with a rounded percentage', () => {
    const { container, rerender } = render(<svg>{renderCustomizedLabel({ percent: 0.256, outerRadius: 10 })}</svg>)
    expect(container).toHaveTextContent('26%')

    rerender(<svg>{renderCustomizedLabel({ percent: 0.04 })}</svg>)
    expect(container).not.toHaveTextContent('%')
  })

  it('meal impact chart renders only with data', () => {
    const empty = render(<MealImpactChart glucoseData={[]} insulinData={[]} mealData={[]} />)
    expect(empty.container).toBeEmptyDOMElement()
    empty.unmount()

    render(<MealImpactChart glucoseData={[glucose(100)]} insulinData={[insulin({ reason: 'correction' })]} mealData={[meal()]} />)
    expect(screen.getByText('Interação Alimentar')).toBeInTheDocument()
  })

  it('merges records of the same instant, skipping basal insulin', () => {
    const data = {
      glucoseData: [glucose(120, at(12))],
      mealData: [meal({ timestamp: at(12), carbs: 10 }), meal({ timestamp: at(12), carbs: 5 })],
      insulinData: [insulin({ units: 2 }), insulin({ units: 3, reason: 'correction' }), insulin({ type: 'basal', units: 20, timestamp: at(7) })],
    }
    const { result } = renderAppHook(() => useMealImpactData(data))

    expect(result.current).toEqual([{
      timestamp: Date.parse(at(12)), glucose: 120, carbs: 15, protein: 20, fat: 10, fiber: 6, calories: 500,
      insulin: 5, mealInsulin: 2, insulinType: 'correction',
    }])
  })
})

describe('meal impact tooltip', () => {
  const show = (payload: Record<string, unknown>, label: unknown = Date.parse(at(12, 5))) =>
    render(<CustomTooltip active payload={[{ payload }] as never} label={label as never} />)

  it('shows glucose, insulin, macros and the effective ratio', () => {
    const { container } = show({ glucose: 130, insulin: 4, mealInsulin: 4, insulinType: 'meal', carbs: 50, protein: 12.4, fat: 3, fiber: 2, calories: 300 })

    expect(container).toHaveTextContent('12:05')
    expect(container).toHaveTextContent('Refeição')
    expect(container).toHaveTextContent('130 mg/dL')
    expect(container).toHaveTextContent('Insulina (Refeição)4 UI')
    expect(container).toHaveTextContent('12g')
    expect(container).toHaveTextContent('1 : 12.5')
  })

  it('leaves correction units out of the effective ratio', () => {
    const { container } = show({ insulin: 6, mealInsulin: 4, insulinType: 'correction', carbs: 50 })

    expect(container).toHaveTextContent('1 : 12.5')
  })

  it('has no ratio when no dose was for the meal', () => {
    const { container } = show({ insulin: 2, insulinType: 'correction', carbs: 50 })

    expect(container).not.toHaveTextContent('Razão')
  })

  it('names corrections and omits what was not recorded', () => {
    const { container } = show({ insulin: 2, insulinType: 'correction' })

    expect(container).toHaveTextContent('Insulina (Correção)')
    expect(container).not.toHaveTextContent('Glicose')
    expect(container).not.toHaveTextContent('Macros')
    expect(container).not.toHaveTextContent('Razão')
  })

  it.each([
    ['inactive', <CustomTooltip key="a" active={false} payload={[{ payload: { glucose: 1 } }] as never} label={0 as never} />],
    ['without data', <CustomTooltip key="b" active payload={[{ payload: {} }] as never} label={0 as never} />],
    ['with an unreadable time', <CustomTooltip key="c" active payload={[{ payload: { glucose: 1 } }] as never} label={'x' as never} />],
  ])('is hidden when %s', (_case, element) => {
    expect(render(element).container).toBeEmptyDOMElement()
  })

  it('accepts dates, timestamps and ISO strings', () => {
    expect(normalizeDate(NOW)).toBe(NOW)
    expect(normalizeDate(NOW.getTime())).toEqual(NOW)
    expect(normalizeDate(NOW.toISOString())).toEqual(NOW)
    expect(normalizeDate('nope')).toBeNull()
    expect(normalizeDate(undefined)).toBeNull()
  })
})

describe('hourly heatmap', () => {
  it('averages the readings of each day and hour', () => {
    const data = [glucose(100, at(8, 0)), glucose(121, at(8, 30)), glucose(90, at(9, 0, 9))]
    const { result } = renderAppHook(() => useHourlyHeatmap(data, '7D'))

    expect(result.current.days).toEqual(['2026-03-09', '2026-03-10'])
    expect(result.current.hours).toHaveLength(24)
    expect(result.current.matrix).toMatchObject({ '2026-03-10-8': 111, '2026-03-09-9': 90, '2026-03-10-9': null })
  })

  it.each([['1D', 14], ['7D', 7], ['30D', 30]] as const)('keeps the latest days for %s (%i)', (period, limit) => {
    const data = Array.from({ length: 40 }, (_, i) => glucose(100, new Date(2026, 0, i + 1, 12).toISOString()))
    const { result } = renderAppHook(() => useHourlyHeatmap(data, period))

    expect(result.current.days).toHaveLength(limit)
    expect(result.current.days.at(-1)).toBe('2026-02-09')
  })

  it.each([
    [null, '#F3F4F6', 'transparent'],
    [69, '#FECACA', '#EF4444'],
    [70, '#D1FAE5', '#10B981'],
    [180, '#D1FAE5', '#10B981'],
    [181, '#FDE68A', '#F59E0B'],
  ])('colours %s', (value, background, border) => {
    expect([getCellColor(value), getCellBorder(value)]).toEqual([background, border])
  })

  it('draws a row per day with a description per cell', () => {
    render(<HourlyHeatmap data={[glucose(100)]} period="1D" />)

    expect(screen.getByRole('heading')).toHaveTextContent('Padrões de Horários')
    expect(screen.getByTitle('100 mg/dL em 10/03 às 8h')).toHaveTextContent('100')
    expect(screen.getAllByTitle('Sem dados')).toHaveLength(23)
  })

  it('renders nothing without readings', () => {
    expect(render(<HourlyHeatmap data={[]} period="7D" />).container).toBeEmptyDOMElement()
  })
})

describe('record controls', () => {
  function renderControls(period: '1D' | '7D' | '30D') {
    const setPeriod = vi.fn()
    const setDate = vi.fn()
    render(<RecordControls period={period} setPeriod={setPeriod} date={NOW} setDate={setDate} />)
    return { setPeriod, setDate }
  }

  it('shows the day in words and picks another one in local time', () => {
    const { setDate } = renderControls('1D')
    expect(screen.getByText('terça-feira, 10 de março')).toBeInTheDocument()
    const input = bySelector<HTMLInputElement>('input[type="date"]')

    fireEvent.change(input, { target: { value: '2026-03-01' } })
    fireEvent.change(input, { target: { value: '' } })

    expect(setDate).toHaveBeenCalledTimes(1)
    expect(setDate).toHaveBeenCalledWith(new Date(2026, 2, 1))
  })

  it('opens the native date picker, with a fallback when unsupported', () => {
    renderControls('1D')
    const input = bySelector<HTMLInputElement>('input[type="date"]')
    const click = vi.spyOn(input, 'click')

    fireEvent.click(bySelector('.date-display'))
    expect(click).toHaveBeenCalled()

    input.showPicker = vi.fn()
    fireEvent.click(bySelector('.date-display'))
    expect(input.showPicker).toHaveBeenCalled()
  })

  it('switches between the day and the overview periods', async () => {
    vi.useRealTimers()
    const { setPeriod } = renderControls('7D')

    for (const name of ['Dia Específico', 'Visão Geral', '7D', '30D']) {
      await userEvent.click(screen.getByRole('button', { name }))
    }

    expect(setPeriod.mock.calls.flat()).toEqual(['1D', '7D', '7D', '30D'])
  })
})

describe('records table', () => {
  function open(glucoseData: GlucoseEntry[], insulinData: InsulinEntry[], mealData: MealEntry[]) {
    // React warns about the missing key on the row fragment.
    vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<RecordsTable glucoseData={glucoseData} insulinData={insulinData} mealData={mealData} />)
    fireEvent.click(screen.getByRole('button', { name: 'Timeline de Registros' }))
    return screen.getAllByRole('row').slice(1)
  }

  it('starts collapsed and can be collapsed again', () => {
    render(<RecordsTable glucoseData={[]} insulinData={[]} mealData={[]} />)
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
    const header = screen.getByRole('button')

    fireEvent.click(header)
    expect(screen.getByText('Sem registros neste período.')).toBeInTheDocument()
    fireEvent.click(header)
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  it('lists every record, newest first', () => {
    const rows = open(
      [glucose(60, at(7)), glucose(100, at(8), 'manual'), glucose(200, at(9))],
      [insulin({ reason: 'correction', type: 'mixed' })],
      [meal({ description: 'Almoço' })],
    )

    expect(rows.map((r) => r.textContent)).toEqual([
      '10/03 12:3040 gAlmoço',
      '10/03 12:006 UIMista (Correção)',
      '10/03 09:00200 mg/dLSensor Libre',
      '10/03 08:00100 mg/dLGlicemia Manual',
      '10/03 07:0060 mg/dLSensor Libre',
    ])
    expect(within(rows[2]).getByText('200')).toHaveClass('high')
    expect(within(rows[3]).getByText('100')).toHaveClass('normal')
    expect(within(rows[4]).getByText('60')).toHaveClass('low')
  })

  it('groups the foods of one meal and expands its details', () => {
    const [row] = open([], [], [
      meal({ description: undefined, food_name: 'Arroz', grams: 100, foods: undefined as never }),
      meal({ id: 'm2', description: 'Jantar', food_name: 'Ovo', grams: 50, portion_label: '1 unidade', foods: undefined as never }),
      meal({ id: 'm3', description: 'Ceia', foods: [{ food_name: 'Pão', grams: 30 }] }),
    ])
    expect(row).toHaveTextContent('120 g')
    expect(row).toHaveTextContent('Jantar, Ceia')

    fireEvent.click(row)
    expect(screen.getByText('Alimentos Consumidos')).toBeInTheDocument()
    expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual([
      'Arroz100g (100g)', 'Ovo1 unidade (50g)', 'Pão30g',
    ])
    expect(screen.getByText('750')).toBeInTheDocument()

    fireEvent.click(row)
    expect(screen.queryByText('Alimentos Consumidos')).not.toBeInTheDocument()
  })

  it('only meals expand, and unnamed ones get a default label', () => {
    const rows = open([glucose(100)], [], [meal()])

    fireEvent.click(rows[1])
    expect(screen.getAllByRole('row')).toHaveLength(3)
    expect(rows[0]).toHaveTextContent('Refeição Registrada')
  })
})
