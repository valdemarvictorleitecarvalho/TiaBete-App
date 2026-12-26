/** Where home keeps its last reading. Shared so that saving new data can drop it. */
export const HOME_READING_KEYS = {
  glucose: "@tiabete:last_glucose",
  status: "@tiabete:last_status",
  fetchedAt: "@tiabete:last_sensor_fetch_time",
} as const;

/** The reading and its status describe what was stored before: neither may be shown again. */
export function forgetHomeReading() {
  Object.values(HOME_READING_KEYS).forEach((key) => localStorage.removeItem(key));
}
