import { useNow } from "@portfolio/ui";
import { findSitter } from "@/data/sitters";
import { isActive, statusOf, type Status } from "@/features/booking/booking";
import { useStore } from "@/features/store";

export const STATUS_LABEL: Record<Status, string> = {
  pending: "Waiting for reply",
  confirmed: "Confirmed",
  declined: "Declined",
  cancelled: "Cancelled",
  done: "Done",
};

/** Prenotazioni con sitter e stato, ricalcolate ogni secondo. */
export function useWalks() {
  const bookings = useStore((s) => s.bookings);
  const now = useNow(true);
  const walks = bookings.flatMap((booking) => {
    const sitter = findSitter(booking.sitterId);
    // Un sitter salvato nel browser e poi tolto dai dati non deve rompere le pagine.
    return sitter ? [{ ...booking, sitter, status: statusOf(booking, !!sitter.declines, now) }] : [];
  });
  return {
    now,
    walks,
    upcoming: walks.filter((w) => isActive(w.status)).sort((a, b) => a.startMs - b.startMs),
    past: walks.filter((w) => !isActive(w.status)).sort((a, b) => b.startMs - a.startMs),
  };
}
