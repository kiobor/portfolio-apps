import { useNow } from "@portfolio/ui";
import { findSitter } from "@/data/sitters";
import { isActive, statusOf, type Status } from "@/features/booking/booking";
import { useStore } from "@/features/store";
import { progressOf } from "@/features/walk/run";

export const STATUS_LABEL: Record<Status, string> = {
  pending: "Waiting for reply",
  confirmed: "Confirmed",
  live: "In progress",
  declined: "Declined",
  dropped: "Sitter cancelled",
  cancelled: "Cancelled",
  done: "Done",
};

export type Walk = ReturnType<typeof useWalks>["walks"][number];

/** Prenotazioni con sitter e stato, ricalcolate ogni secondo. */
export function useWalks() {
  const bookings = useStore((s) => s.bookings);
  const now = useNow(true);
  const walks = bookings.flatMap((booking) => {
    const sitter = findSitter(booking.sitterId);
    // Un sitter salvato nel browser e poi tolto dai dati non deve rompere le pagine.
    if (!sitter) return [];
    const progress = booking.run && progressOf(booking.run, booking.minutes, now);
    return [{ ...booking, sitter, progress, status: statusOf(booking, !!sitter.declines, now) }];
  });
  // Una rinuncia del sitter resta in vista finché l'owner non ha un'altra passeggiata a quell'ora.
  const open = (w: (typeof walks)[number]) =>
    isActive(w.status) ||
    (w.status === "dropped" && w.startMs > now && !walks.some((o) => o.startMs === w.startMs && isActive(o.status)));
  const rank = (w: (typeof walks)[number]) => (w.status === "live" ? 0 : 1);
  return {
    now,
    walks,
    upcoming: walks.filter(open).sort((a, b) => rank(a) - rank(b) || a.startMs - b.startMs),
    past: walks.filter((w) => !open(w)).sort((a, b) => b.startMs - a.startMs),
  };
}
