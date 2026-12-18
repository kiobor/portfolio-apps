import { sitters, type Sitter, type Size } from "@/data/sitters";

const HOUR = 3_600_000;
const DAYS_AHEAD = 14;

export const LENGTHS = [30, 45, 60] as const;
export const SORTS = ["rating", "price", "distance"] as const;
/** Partenze possibili: ogni mezz'ora, dalle 07:00 alle 19:30. */
export const TIMES = Array.from({ length: 26 }, (_, i) => {
  const minutes = 7 * 60 + i * 30;
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${minutes % 60 === 0 ? "00" : "30"}`;
});

export type Search = {
  day: string;
  time: string;
  minutes: (typeof LENGTHS)[number];
  sort: (typeof SORTS)[number];
};

const dayKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

export function dayOptions(now: number): string[] {
  const today = new Date(now);
  return Array.from({ length: DAYS_AHEAD }, (_, i) =>
    dayKey(new Date(today.getFullYear(), today.getMonth(), today.getDate() + i)),
  );
}

export const startOf = (day: string, time: string) => new Date(`${day}T${time}:00`).getTime();

/** Servono almeno due ore di preavviso, entro i giorni offerti dalla ricerca. */
export const isBookable = (startMs: number, now: number) =>
  startMs >= now + 2 * HOUR && dayOptions(now).includes(dayKey(new Date(startMs)));

/** I parametri arrivano dall'indirizzo: tutto ciò che non si riconosce torna al valore di partenza. */
export function parseSearch(params: URLSearchParams, now: number): Search {
  const days = dayOptions(now);
  const day = params.get("day") ?? "";
  const time = params.get("time") ?? "";
  return {
    day: days.includes(day) ? day : days[1]!,
    time: TIMES.includes(time) ? time : "12:30",
    minutes: LENGTHS.find((m) => String(m) === params.get("min")) ?? 30,
    sort: SORTS.find((s) => s === params.get("sort")) ?? "rating",
  };
}

export const toQuery = (search: Search) =>
  new URLSearchParams({
    day: search.day,
    time: search.time,
    min: String(search.minutes),
    sort: search.sort,
  }).toString();

const order: Record<Search["sort"], (a: Sitter, b: Sitter) => number> = {
  rating: (a, b) => (b.rating ?? 0) - (a.rating ?? 0),
  price: (a, b) => a.rateCents - b.rateCents,
  distance: (a, b) => a.metres - b.metres,
};

export function isFree(sitter: Sitter, startMs: number, minutes: number): boolean {
  const start = new Date(startMs);
  const from = start.getHours() * 60 + start.getMinutes();
  return sitter.days.includes(start.getDay()) && from >= sitter.from * 60 && from + minutes <= sitter.to * 60;
}

export function freeSitters(search: Search, size: Size): Sitter[] {
  const start = startOf(search.day, search.time);
  return sitters
    .filter((s) => s.sizes.includes(size) && isFree(s, start, search.minutes))
    .sort(order[search.sort]);
}

/** L'orario libero più vicino dopo quello chiesto e quello più vicino prima. */
export function closestTimes(search: Search, size: Size, now: number) {
  const wanted = startOf(search.day, search.time);
  const slots = dayOptions(now)
    .flatMap((day) => TIMES.map((time) => ({ day, time })))
    .map((slot) => ({
      ...slot,
      start: startOf(slot.day, slot.time),
      count: freeSitters({ ...search, ...slot }, size).length,
    }))
    .filter((slot) => slot.count > 0 && slot.start !== wanted && isBookable(slot.start, now));
  const after = slots.find((slot) => slot.start > wanted);
  const before = slots.filter((slot) => slot.start < wanted).at(-1);
  return [after, before].flatMap((slot) =>
    slot ? [{ day: slot.day, time: slot.time, count: slot.count }] : [],
  );
}

/** La ricerca che corrisponde a una passeggiata già prenotata, per proporre altri sitter. */
export function searchFor(startMs: number, minutes: number): Search {
  const d = new Date(startMs);
  return {
    day: dayKey(d),
    time: `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`,
    minutes: LENGTHS.find((m) => m === minutes) ?? 30,
    sort: "rating",
  };
}
