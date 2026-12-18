// A mano invece di Intl: il formato è identico in ogni browser e nei test.
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function dayLabel(ms: number) {
  const d = new Date(ms);
  return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

export const timeLabel = (ms: number) =>
  `${String(new Date(ms).getHours()).padStart(2, "0")}:${String(new Date(ms).getMinutes()).padStart(2, "0")}`;

export const when = (ms: number) => `${dayLabel(ms)}, ${timeLabel(ms)}`;

export const money = (cents: number) => `€${(cents / 100).toFixed(2)}`;

export const distance = (metres: number) =>
  metres < 1000 ? `${metres} m` : `${(metres / 1000).toFixed(1)} km`;

export const firstName = (name: string) => name.split(" ")[0]!;
