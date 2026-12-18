import { progressOf, type Run } from "@/features/walk/run";

const HOUR = 3_600_000;
/** Nella demo il sitter risponde dopo pochi secondi. */
export const REPLY_MS = 6_000;

export type Booking = {
  id: string;
  sitterId: string;
  startMs: number;
  minutes: number;
  totalCents: number;
  meet: boolean;
  createdAt: number;
  cancelled?: { feeCents: number };
  /** Il sitter ha rinunciato. */
  droppedAt?: number;
  run?: Run;
  rating?: number;
};

export type Status = "pending" | "confirmed" | "live" | "declined" | "dropped" | "cancelled" | "done";

export function priceOf(rateCents: number, minutes: number) {
  const walk = Math.round((rateCents * minutes) / 30);
  const fee = Math.round(walk * 0.15);
  return { walk, fee, total: walk + fee };
}

export const freeUntil = (startMs: number) => startMs - 24 * HOUR;

/** La penale: metà del totale. La stessa regola mostrata prima di inviare la richiesta. */
export const lateFee = (totalCents: number) => Math.round(totalCents / 2);

export const cancelFee = (booking: Booking, status: Status, now: number) =>
  status === "confirmed" && now > freeUntil(booking.startMs) ? lateFee(booking.totalCents) : 0;

export const replyBy = (createdAt: number, startMs: number) =>
  Math.min(createdAt + 24 * HOUR, startMs - 2 * HOUR);

/** Lo stato si ricava dall'ora: niente timer da tenere vivi e sopravvive al ricaricamento. */
export function statusOf(booking: Booking, declines: boolean, now: number): Status {
  if (booking.cancelled) return "cancelled";
  if (booking.droppedAt) return "dropped";
  if (booking.run) return progressOf(booking.run, booking.minutes, now).endedAt ? "done" : "live";
  if (now - booking.createdAt < REPLY_MS) return "pending";
  if (declines) return "declined";
  return now > booking.startMs + booking.minutes * 60_000 ? "done" : "confirmed";
}

export const isActive = (status: Status) => status === "pending" || status === "confirmed" || status === "live";

/** Lo stesso cane non può avere due passeggiate insieme. */
export function overlapsActive(
  bookings: Booking[],
  startMs: number,
  minutes: number,
  now: number,
  declines: (sitterId: string) => boolean,
): boolean {
  return bookings.some(
    (b) =>
      isActive(statusOf(b, declines(b.sitterId), now)) &&
      startMs < b.startMs + b.minutes * 60_000 &&
      b.startMs < startMs + minutes * 60_000,
  );
}
