import type { HomeGlucose } from "../hooks/@types";

// The sensor sends a new value every few minutes, so anything older than this no longer describes "now".
const STALE_AFTER_MS = 15 * 60 * 1000;

/** LibreLinkUp sends UTC as "M/D/YYYY h:mm:ss AM", without a time zone. */
export function parseSensorTimestamp(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const time = Date.parse(`${value} UTC`);
  return Number.isNaN(time) ? undefined : new Date(time).toISOString();
}

export function describeReading({ source, measuredAt }: Pick<HomeGlucose, "source" | "measuredAt">, now: number) {
  const origin = source === "sensor" ? "Sensor" : "Informado por você";
  const time = measuredAt ? Date.parse(measuredAt) : Number.NaN;
  if (Number.isNaN(time)) return { text: `${origin}, horário desconhecido`, stale: true };

  const date = new Date(time);
  const clock = date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  const sameDay = date.toDateString() === new Date(now).toDateString();
  const day = sameDay ? "hoje" : date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });

  return { text: `${origin}, ${day} às ${clock}`, stale: now - time > STALE_AFTER_MS };
}
