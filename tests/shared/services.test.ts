import { beforeEach, describe, expect, it, vi } from 'vitest'
import { CommunityService } from '@features/community/services/community.service'
import { formatTime, getFirstName } from '@features/community/domain/post-format'
import { mapBadges } from '@features/community/services/utils'
import { ACHIEVEMENTS } from '@features/community/components/achievements/@constants'
import { HOME_READING_KEYS } from '@shared/services/home-reading-cache'
import { getMyGlucose, saveGlucose } from '@shared/services/onboarding/glucose/glucose.service'
import { getMyGoals, saveGoals } from '@shared/services/onboarding/goals/goals.service'
import { getMyInsulinRatio, saveInsulinRatio } from '@shared/services/onboarding/insulin-ratio/insulin-ratio.service'
import { getMyPantry, savePantry } from '@shared/services/onboarding/pantry/pantry.service'
import { getMySensor, saveSensor } from '@shared/services/onboarding/sensor/sensor.service'
import { getRecipeDetails, getSmartRecipes } from '@shared/services/recipes/recipe.service'
import { registerInsulin } from '@shared/services/register-insulin/register-insuline.service'
import { saveMeal, searchFoods } from '@features/register-meal/services/register-meal.service'
import { getSupportLocations } from '@features/support-locations/services/support-location.service'
import { mapCategoryToType } from '@features/support-locations/services/utils'
import { argsOf, fakeUser, onTable, queries, queriesFor, setSession, supabase } from '../support/fake-supabase'

const failure = { message: 'boom', code: 'X' }
const NOW = new Date('2026-03-10T12:00:00.000Z')

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(NOW)
  setSession(fakeUser())
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

describe('glucose service', () => {
  it('stores the reading for the current user, stamped now when no time is given', async () => {
    await saveGlucose({ value: 110 })

    expect(argsOf(queriesFor('user_glucose', 'insert')[0], 'insert')?.[0]).toEqual({
      user_id: 'user-1',
      value: 110,
      measured_at: NOW.toISOString(),
    })
  })

  it('keeps the informed measurement time', async () => {
    await saveGlucose({ value: 110, measuredAt: '2026-01-01T00:00:00.000Z' })

    expect(argsOf(queries[0], 'insert')?.[0]).toMatchObject({ measured_at: '2026-01-01T00:00:00.000Z' })
  })

  it('lists readings newest first', async () => {
    onTable('user_glucose', { data: [{ value: 90 }] })

    await expect(getMyGlucose()).resolves.toEqual([{ value: 90 }])
    expect(argsOf(queries[0], 'order')).toEqual(['measured_at', { ascending: false }])
  })
})

describe('goals, sensor and insulin ratio services', () => {
  it('upserts goals using the column names of the database', async () => {
    await saveGoals({ min: 80, max: 160 })

    expect(argsOf(queries[0], 'upsert')?.[0]).toEqual({ user_id: 'user-1', min_glucose: 80, max_glucose: 160 })
  })

  it('hands the sensor account to the function, which is the one that stores it', async () => {
    await saveSensor({ email: 'a@b.c', password: 'pw' })

    expect(supabase.functions.invoke).toHaveBeenCalledWith('libre-reader', { body: { action: 'save', email: 'a@b.c', password: 'pw' } })
    expect(queries).toHaveLength(0)
  })

  it('drops the cached home reading once another sensor account is linked', async () => {
    localStorage.setItem(HOME_READING_KEYS.glucose, '{"value":1}')

    await saveSensor({ email: 'a@b.c', password: 'pw' })

    expect(localStorage.getItem(HOME_READING_KEYS.glucose)).toBeNull()
  })

  it('keeps the cached home reading when the account cannot be linked', async () => {
    localStorage.setItem(HOME_READING_KEYS.glucose, '{"value":1}')
    supabase.functions.invoke.mockResolvedValue({ data: null, error: failure })

    await expect(saveSensor({ email: 'a@b.c', password: 'pw' })).rejects.toBe(failure)

    expect(localStorage.getItem(HOME_READING_KEYS.glucose)).toBe('{"value":1}')
  })

  it('never reads the sensor password', async () => {
    await getMySensor()

    expect(argsOf(queries[0], 'select')).toEqual(['email'])
  })

  const noRatios = {
    single_ratio: null, breakfast_ratio: null, lunch_ratio: null, dinner_ratio: null, supper_ratio: null,
  }
  const meals = (breakfast: string, lunch: string, dinner: string, supper: string) => [
    { label: 'Café da Manhã', value: breakfast }, { label: 'Almoço', value: lunch },
    { label: 'Jantar', value: dinner }, { label: 'Ceia', value: supper },
  ]
  const upserted = () => argsOf(queries[0], 'upsert')?.[0]

  it('upserts one insulin ratio per user, clearing the per-meal columns', async () => {
    await saveInsulinRatio({ customByTime: false, ratios: { value: '12' } })

    expect(argsOf(queries[0], 'upsert')).toEqual([
      { user_id: 'user-1', custom_by_time: false, ...noRatios, single_ratio: 12 },
      { onConflict: 'user_id' },
    ])
  })

  it('stores each meal in its own column, whatever the order, clearing the single ratio', async () => {
    await saveInsulinRatio({ customByTime: true, ratios: meals('8', '9', '10', '11').reverse() })

    expect(upserted()).toEqual({
      user_id: 'user-1', custom_by_time: true, single_ratio: null,
      breakfast_ratio: 8, lunch_ratio: 9, dinner_ratio: 10, supper_ratio: 11,
    })
  })

  it.each([['', null], ['  ', null], ['0', null], ['12,5', 12.5], [' 7.5 ', 7.5], ['999.9', 999.9]])(
    'stores the ratio typed as "%s" as %s',
    async (value, stored) => {
      await saveInsulinRatio({ customByTime: false, ratios: { value } })

      expect(upserted()).toMatchObject({ single_ratio: stored })
    },
  )

  // The column holds one decimal place: more digits would be silently rounded.
  it.each(['abc', '12g', '-3', '1.2.3', '1,', '12.55', '1000', '0.0', '1e2'])(
    'rejects "%s" without writing anything',
    async (value) => {
      await expect(saveInsulinRatio({ customByTime: false, ratios: { value } })).rejects.toThrow('Razão de insulina inválida')
      await expect(saveInsulinRatio({ customByTime: true, ratios: meals('8', value, '', '') })).rejects.toThrow()
      expect(queries).toHaveLength(0)
    },
  )

  it('refuses a meal it has no column for', async () => {
    await expect(
      saveInsulinRatio({ customByTime: true, ratios: [{ label: 'Lanche', value: '8' }] }),
    ).rejects.toThrow('Lanche')
    expect(queries).toHaveLength(0)
  })

  it('reads the per-meal columns back into the labelled list', async () => {
    onTable('user_insulin_ratio', {
      data: { ...noRatios, custom_by_time: true, breakfast_ratio: 8, dinner_ratio: 10.5, supper_ratio: 11 },
    })

    await expect(getMyInsulinRatio()).resolves.toEqual({ customByTime: true, ratios: meals('8', '', '10.5', '11') })
  })

  it('reads the single ratio back', async () => {
    onTable('user_insulin_ratio', { data: { ...noRatios, custom_by_time: false, single_ratio: 15 } })

    await expect(getMyInsulinRatio()).resolves.toEqual({ customByTime: false, ratios: { value: '15' } })
  })

  it.each([
    ['user_goals', getMyGoals],
    ['user_sensor', getMySensor],
  ])('reads the single row of %s', async (table, load) => {
    onTable(table, { data: { id: 1 } })

    await expect(load()).resolves.toEqual({ id: 1 })
  })

  it.each([
    ['user_goals', getMyGoals],
    ['user_sensor', getMySensor],
    ['user_insulin_ratio', getMyInsulinRatio],
  ])('treats a missing row in %s as no data, not as an error', async (table, load) => {
    onTable(table, { data: null, error: { code: 'PGRST116' } })

    await expect(load()).resolves.toBeNull()
  })
})

describe('signed out', () => {
  it.each([
    ['glucose', () => saveGlucose({ value: 1 })],
    ['goals', () => saveGoals({ min: 1, max: 2 })],
    ['sensor', () => saveSensor({ email: 'a@b.c', password: 'pw' })],
    ['insulin ratio', () => saveInsulinRatio({ customByTime: false, ratios: { value: '1' } })],
    ['pantry', () => savePantry({ items: ['arroz'] })],
  ])('refuses to save the %s', async (_name, save) => {
    setSession(null)

    await expect(save()).rejects.toThrow('Usuário não autenticado')
    expect(queries).toHaveLength(0)
    expect(supabase.rpc).not.toHaveBeenCalled()
    expect(supabase.functions.invoke).not.toHaveBeenCalled()
  })
})

describe('database errors', () => {
  it.each([
    ['user_glucose', () => saveGlucose({ value: 1 })],
    ['user_glucose', () => getMyGlucose()],
    ['user_goals', () => saveGoals({ min: 1, max: 2 })],
    ['user_goals', () => getMyGoals()],
    ['user_sensor', () => saveSensor({} as never)],
    ['user_sensor', () => getMySensor()],
    ['user_insulin_ratio', () => saveInsulinRatio({ customByTime: false, ratios: { value: '1' } })],
    ['user_insulin_ratio', () => getMyInsulinRatio()],
    ['user_pantry', () => getMyPantry()],
    ['insulin_records', () => registerInsulin({ units: 1, type: 'basal', reason: 'other', date: NOW })],
    ['posts_feed', () => CommunityService.getPosts()],
    ['posts_feed', () => CommunityService.getMyPosts('user-1')],
    ['comments_feed', () => CommunityService.getComments('p1')],
    ['posts', () => CommunityService.createPost('x', 'user-1')],
    ['comments', () => CommunityService.addComment('p1', 'x', 'user-1')],
  ])('propagates the error of %s', async (table, call) => {
    onTable(table, { data: null, error: failure })
    supabase.functions.invoke.mockResolvedValue({ data: null, error: failure })

    await expect(call()).rejects.toBe(failure)
  })
})

describe('meal registration errors', () => {
  it('propagates the error of register_meal', async () => {
    supabase.rpc.mockResolvedValue({ data: null, error: failure })

    await expect(saveMeal({ items: [] })).rejects.toBe(failure)
  })

  it('refuses to register a meal when signed out', async () => {
    setSession(null)

    await expect(saveMeal({ items: [] })).rejects.toThrow('Usuário não autenticado')
    expect(supabase.rpc).not.toHaveBeenCalled()
  })
})

describe('pantry service', () => {
  it('replaces the whole pantry in a single database call', async () => {
    await savePantry({ items: ['arroz', 'ovos'] })

    expect(supabase.rpc).toHaveBeenCalledExactlyOnceWith('save_pantry', { items: ['arroz', 'ovos'] })
    expect(queriesFor('user_pantry')).toHaveLength(0)
  })

  it('sends an empty list to clear the pantry', async () => {
    await savePantry({ items: [] })

    expect(supabase.rpc).toHaveBeenCalledExactlyOnceWith('save_pantry', { items: [] })
  })

  it('propagates the error of save_pantry', async () => {
    supabase.rpc.mockResolvedValue({ data: null, error: failure })

    await expect(savePantry({ items: ['arroz'] })).rejects.toBe(failure)
  })

  it('returns plain item ids', async () => {
    onTable('user_pantry', { data: [{ item: 'arroz' }, { item: 'leite' }] })

    await expect(getMyPantry()).resolves.toEqual(['arroz', 'leite'])
  })
})

describe('recipe service', () => {
  const row = {
    id: 'r1', title: 'Risoto', image_url: 'img', calories: '200', carbs: '10.5',
    protein: '5', fat: '2', fiber: '1', match_percentage: 66.6,
  }

  it('maps smart recipes, converting numbers and rounding the match', async () => {
    supabase.rpc.mockResolvedValue({ data: [row], error: null })

    await expect(getSmartRecipes()).resolves.toEqual([
      { id: 'r1', title: 'Risoto', image: 'img', calories: 200, carbs: 10.5, protein: 5, fat: 2, fiber: 1, matchPercentage: 67 },
    ])
    expect(supabase.rpc).toHaveBeenCalledWith('get_smart_recipes')
  })

  it('keeps fat and fiber null when the source does not inform them', async () => {
    const unknown = { ...row, fat: null, fiber: null }
    supabase.rpc.mockResolvedValue({ data: [unknown], error: null })
    onTable('recipes', { data: { ...unknown, preparation: 'p', recipe_ingredients: [] } })

    await expect(getSmartRecipes()).resolves.toEqual([expect.objectContaining({ fat: null, fiber: null })])
    await expect(getRecipeDetails('r1')).resolves.toMatchObject({ fat: null, fiber: null })
  })

  it('returns no recipes when the query fails', async () => {
    supabase.rpc.mockResolvedValue({ data: null, error: failure })

    await expect(getSmartRecipes()).resolves.toEqual([])
  })

  it('groups ingredients by section, keeping the key of the database', async () => {
    onTable('recipes', {
      data: {
        ...row,
        description: 'd',
        preparation: 'p',
        recipe_ingredients: [
          { name: 'arroz', quantity: '1 xícara', section: 'main' },
          { name: 'salsa', quantity: '2 colheres', section: 'sauce' },
          { name: 'sal', quantity: '1 pitada', section: 'main' },
        ],
      },
    })

    await expect(getRecipeDetails('r1')).resolves.toMatchObject({
      id: 'r1',
      calories: 200,
      matchPercentage: 0,
      preparation: 'p',
      ingredients: { main: ['1 xícara arroz', '1 pitada sal'], sauce: ['2 colheres salsa'] },
    })
    expect(argsOf(queries[0], 'eq')).toEqual(['id', 'r1'])
  })

  it('reads the ingredients in recipe order', async () => {
    await getRecipeDetails('r1')

    expect(argsOf(queries[0], 'order')).toEqual(['position', { referencedTable: 'recipe_ingredients' }])
  })

  it('returns null for an unknown recipe', async () => {
    await expect(getRecipeDetails('nope')).resolves.toBeNull()
  })
})

describe('insulin and meal records', () => {
  it('stores the insulin application with its moment', async () => {
    await registerInsulin({ units: 4, type: 'rapid', reason: 'correction', date: NOW })

    expect(argsOf(queries[0], 'insert')?.[0]).toEqual({
      user_id: 'user-1', units: 4, type: 'rapid', reason: 'correction', applied_at: NOW.toISOString(),
    })
  })

  it('registers the meal in one call, with the selected portion and computed totals', async () => {
    await saveMeal({
      items: [{
        id: 'f1', name: 'Arroz', image_url: '', calories: 100, carbs: 20, protein: 2, fat: 1, fiber: 1,
        portions: [
          { id: 'a', label: '100 g', grams: 100, kind: 'GRAM' },
          { id: 'b', label: 'concha', grams: 80, kind: 'UNIT' },
        ],
        grams: 160, stepGrams: 80, selectedPortionIndex: 1,
        totalCalories: 160, totalCarbs: 32, totalProtein: 3.2, totalFat: 1.6, totalFiber: 1.6,
      }],
    })

    expect(supabase.rpc).toHaveBeenCalledWith('register_meal', {
      items: [{
        food_id: 'f1', food_name: 'Arroz', portion_label: 'concha', grams: 160,
        total_calories: 160, total_carbs: 32, total_protein: 3.2, total_fat: 1.6, total_fiber: 1.6,
      }],
    })
    expect(queries).toHaveLength(0)
  })

  const foodRow = {
    id: 'f1', name: 'Arroz', image_url: 'i', calories: '130', carbs: '28', protein: '2.5', fat: '0.2', fiber: '1.6',
    food_portions: [{ id: 'a', label: '100 g', grams: '100' }, { id: 'b', label: 'concha', grams: '80' }],
  }

  it('maps foods and classifies their portions', async () => {
    onTable('foods', { data: [foodRow] })

    const [food] = await searchFoods('')

    expect(food).toMatchObject({ calories: 130, carbs: 28, protein: 2.5 })
    expect(food.portions).toEqual([
      { id: 'a', label: '100 g', grams: 100, kind: 'GRAM' },
      { id: 'b', label: 'concha', grams: 80, kind: 'UNIT' },
    ])
    expect(argsOf(queries[0], 'ilike')).toBeUndefined()
  })

  it('reads the portions in their defined order, so the first one is the default', async () => {
    await searchFoods('')

    expect(argsOf(queries[0], 'order')).toEqual(['position', { referencedTable: 'food_portions' }])
  })

  it('filters by name when there is a query', async () => {
    await searchFoods('arr')

    expect(argsOf(queries[0], 'ilike')).toEqual(['name', '%arr%'])
  })

  it('returns no foods when the query fails', async () => {
    onTable('foods', { data: null, error: failure })

    await expect(searchFoods('x')).resolves.toEqual([])
  })
})

describe('community service', () => {
  const post = {
    id: 'p1', author_name: ' Maria Clara Lima ', author_avatar: null, created_at: '2026-03-10T11:00:00.000Z',
    content: 'oi', likes_count: null, comments_count: 2, is_liked_by_user: true,
    has_commented_by_user: false, author_badges: null,
  }

  it('maps feed posts with first name, relative time and closed UI state', async () => {
    onTable('posts_feed', { data: [post] })

    await expect(CommunityService.getPosts()).resolves.toEqual([{
      id: 'p1', author: 'Maria', avatar: '', time: 'há cerca de 1 hora', content: 'oi', likes: 0,
      commentsCount: 2, isLiked: true, hasCommented: false, isReplying: false, showComments: false,
      commentsList: [], badges: [],
    }])
  })

  it.each([
    ['a file of the bucket', 'user-9.png?t=5', 'http://cdn.test/user-9.png?t=5'],
    ['a Google picture', 'https://lh3.googleusercontent.com/a/x', 'https://lh3.googleusercontent.com/a/x'],
    ['no picture', null, ''],
  ])('shows the avatar from %s', async (_case, stored, shown) => {
    onTable('posts_feed', { data: [{ ...post, author_avatar: stored }] })

    await expect(CommunityService.getPosts()).resolves.toEqual([expect.objectContaining({ avatar: shown })])
  })

  it('restricts "my posts" to the user', async () => {
    onTable('posts_feed', { data: [post] })

    await expect(CommunityService.getMyPosts('user-9')).resolves.toHaveLength(1)
    expect(argsOf(queries[0], 'eq')).toEqual(['user_id', 'user-9'])
  })

  it('maps the comments of a post', async () => {
    onTable('comments_feed', {
      data: [{ id: 'c1', author_name: '', author_avatar: 'a.png', content: 'x', created_at: NOW.toISOString(), likes_count: 3, is_liked_by_user: false, author_badges: [] }],
    })

    await expect(CommunityService.getComments('p1')).resolves.toEqual([
      expect.objectContaining({ id: 'c1', author: 'Usuário', avatar: 'http://cdn.test/a.png', likes: 3, isLiked: false }),
    ])
    expect(argsOf(queries[0], 'eq')).toEqual(['post_id', 'p1'])
  })

  it.each([
    ['all posts', 'posts_feed', () => CommunityService.getPosts(), false],
    ['my posts', 'posts_feed', () => CommunityService.getMyPosts('user-1'), false],
    ['comments', 'comments_feed', () => CommunityService.getComments('p1'), true],
  ])('orders %s by creation date', async (_name, table, load, ascending) => {
    await load()

    expect(argsOf(queriesFor(table)[0], 'order')).toEqual(['created_at', { ascending }])
  })

  it('creates posts and comments for the user', async () => {
    await CommunityService.createPost('novo', 'user-1')
    await CommunityService.addComment('p1', 'resposta', 'user-1')

    expect(argsOf(queriesFor('posts', 'insert')[0], 'insert')?.[0]).toEqual({ content: 'novo', user_id: 'user-1' })
    expect(argsOf(queriesFor('comments', 'insert')[0], 'insert')?.[0]).toEqual({ post_id: 'p1', content: 'resposta', user_id: 'user-1' })
  })

  it.each([
    ['post_likes', 'post_id', CommunityService.toggleLikePost],
    ['comment_likes', 'comment_id', CommunityService.toggleLikeComment],
  ])('toggles rows of %s', async (table, column, toggle) => {
    await toggle('x1', 'user-1', false)
    await toggle('x1', 'user-1', true)

    expect(argsOf(queriesFor(table, 'insert')[0], 'insert')?.[0]).toEqual({ [column]: 'x1', user_id: 'user-1' })
    expect(argsOf(queriesFor(table, 'delete')[0], 'match')?.[0]).toEqual({ [column]: 'x1', user_id: 'user-1' })
  })

  it('rejects when a like cannot be saved', async () => {
    onTable('post_likes', { error: failure })

    await expect(CommunityService.toggleLikePost('p1', 'user-1', false)).rejects.toBeDefined()
  })

  it('formats unreadable dates as "recentemente"', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {})

    expect(formatTime('not a date')).toBe('recentemente')
  })

  it('takes the first name, with a fallback', () => {
    expect(getFirstName('João Pedro')).toBe('João')
    expect(getFirstName('')).toBe('Usuário')
  })

  it('turns badge ids into badges, dropping unknown ids', () => {
    const badges = mapBadges([...ACHIEVEMENTS.map((a) => a.id), 'unknown'])

    expect(badges.map((b) => b.title)).toEqual(ACHIEVEMENTS.map((a) => a.title))
    expect(badges.every((b) => /^#[0-9A-F]{6}$/i.test(b.color))).toBe(true)
    expect(mapBadges(null)).toEqual([])
  })
})

describe('support location service', () => {
  it.each([
    ['Farmácia', 'PHARMACY'],
    ['Hospital', 'HOSPITAL'],
    ['Clínica Especializada', 'CLINIC'],
    ['Nutricionista', 'NUTRITIONIST'],
    ['Academia', 'OTHER'],
  ])('maps category %s to %s', (category, type) => {
    expect(mapCategoryToType(category)).toBe(type)
  })

  it('maps rows with fallbacks and ranks partners first', async () => {
    onTable('support_locations_ranked', {
      data: [{ id: 's1', name: 'N', address: 'A', phone: null, display_distance: null, is_partner: null, coupon_code: null, category: 'Hospital' }],
    })

    await expect(getSupportLocations()).resolves.toEqual([
      { id: 's1', name: 'N', address: 'A', phone: 'Sem telefone', distance: '--', isPartner: false, coupon: undefined, type: 'HOSPITAL' },
    ])
    expect(queries[0].ops.filter((o) => o.method === 'order').map((o) => o.args[0])).toEqual(['is_partner', 'coupon_code', 'distance_km'])
  })

  it('searches name and address', async () => {
    await getSupportLocations('centro')

    expect(argsOf(queries[0], 'or')).toEqual(['name.ilike."%centro%",address.ilike."%centro%"'])
  })

  // Two layers: LIKE escapes "\", "%" and "_"; then the quoted PostgREST value escapes "\" and '"'.
  // PostgREST turns every "*" into "%" and offers no escape for it, so it is searched as "any one character".
  it.each([
    ['a comma', 'Rua A, 10', 'Rua A, 10'],
    ['parentheses and dots', 'Centro (Sul) n.1:2', 'Centro (Sul) n.1:2'],
    ['a quote', 'Bar "Zé"', String.raw`Bar \"Zé\"`],
    ['a backslash', String.raw`a\b`, String.raw`a\\\\b`],
    ['a percent sign', '100%', String.raw`100\\%`],
    ['an underscore', 'a_b', String.raw`a\\_b`],
    ['an asterisk', 'a*b', 'a_b'],
  ])('takes %s as part of the searched text', async (_, query, value) => {
    await getSupportLocations(query)

    expect(argsOf(queries[0], 'or')).toEqual([`name.ilike."%${value}%",address.ilike."%${value}%"`])
  })

  it('returns no locations when the query fails', async () => {
    onTable('support_locations_ranked', { data: null, error: failure })

    await expect(getSupportLocations('x')).resolves.toEqual([])
  })
})
