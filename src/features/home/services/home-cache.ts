import type { Recipe } from "@shared/@types";
import { HOME_READING_KEYS } from "@shared/services/home-reading-cache";
import type { GlucoseStatus, HomeGlucose } from "../@types";

const { glucose: GLUCOSE_KEY, status: STATUS_KEY, fetchedAt: LAST_FETCH_KEY } = HOME_READING_KEYS;
const RECIPES_KEY = "@tiabete:smart_recipes";
const OWNER_KEY = "@tiabete:cache_owner";

/** Minimum interval in milliseconds between automatic glucose fetches. */
const SENSOR_COOLDOWN = 1000 * 60 * 5;

function readJson<T>(key: string, fallback: T): T {
  const cached = localStorage.getItem(key);
  try {
    return cached ? JSON.parse(cached) : fallback;
  } catch {
    return fallback;
  }
}

/** Last data shown on Home, kept in localStorage so it survives reopening the app. */
export const homeCache = {
  /**
   * The cache holds health data, so it is only reused by the account that wrote it.
   * Returns true when another account's entries had to be dropped.
   */
  claim(userId: string) {
    if (localStorage.getItem(OWNER_KEY) === userId) return false;
    [GLUCOSE_KEY, STATUS_KEY, RECIPES_KEY, LAST_FETCH_KEY].forEach((key) => localStorage.removeItem(key));
    localStorage.setItem(OWNER_KEY, userId);
    return true;
  },

  readGlucose: () => readJson<HomeGlucose | null>(GLUCOSE_KEY, null),

  readStatus: () => (localStorage.getItem(STATUS_KEY) || "normal") as GlucoseStatus,

  readRecipes: () => readJson<Recipe[]>(RECIPES_KEY, []),

  /** True while the cached reading is recent enough to skip asking again. */
  hasFreshGlucose(now: number) {
    const lastFetch = Number(localStorage.getItem(LAST_FETCH_KEY) || 0);
    return !!localStorage.getItem(GLUCOSE_KEY) && now - lastFetch < SENSOR_COOLDOWN;
  },

  /** `fetchedAt` is in epoch milliseconds and starts the cooldown. */
  saveGlucose(glucose: HomeGlucose, status: GlucoseStatus, fetchedAt: number) {
    localStorage.setItem(GLUCOSE_KEY, JSON.stringify(glucose));
    localStorage.setItem(STATUS_KEY, status);
    localStorage.setItem(LAST_FETCH_KEY, fetchedAt.toString());
  },

  saveRecipes(recipes: Recipe[]) {
    localStorage.setItem(RECIPES_KEY, JSON.stringify(recipes));
  },
};
