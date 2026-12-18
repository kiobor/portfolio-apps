import { cancelFee, overlapsActive, priceOf, replyBy, statusOf, type Booking } from "./booking";

const HOUR = 3_600_000;
const created = new Date(2026, 11, 18, 9, 0).getTime();
const start = new Date(2026, 11, 22, 12, 30).getTime();
const booking: Booking = {
  id: "a",
  sitterId: "marta",
  startMs: start,
  minutes: 30,
  totalCents: 1380,
  meet: false,
  createdAt: created,
};

it("adds a 15% service fee, scaled by the length of the walk", () => {
  expect(priceOf(1200, 30)).toEqual({ walk: 1200, fee: 180, total: 1380 });
  expect(priceOf(1200, 45)).toEqual({ walk: 1800, fee: 270, total: 2070 });
});

it("waits a few seconds, then the sitter answers", () => {
  expect(statusOf(booking, false, created + 1000)).toBe("pending");
  expect(statusOf(booking, false, created + 10_000)).toBe("confirmed");
  expect(statusOf(booking, true, created + 10_000)).toBe("declined");
  expect(statusOf(booking, false, start + HOUR)).toBe("done");
  expect(statusOf({ ...booking, cancelled: { feeCents: 0 } }, false, start + HOUR)).toBe("cancelled");
});

it("charges half only after the free period of a confirmed walk", () => {
  expect(cancelFee(booking, "confirmed", start - 25 * HOUR)).toBe(0);
  expect(cancelFee(booking, "confirmed", start - 23 * HOUR)).toBe(690);
  expect(cancelFee(booking, "pending", start - 23 * HOUR)).toBe(0);
});

it("gives the sitter a day to reply, and never less than two hours before the walk", () => {
  expect(replyBy(created, start)).toBe(created + 24 * HOUR);
  expect(replyBy(start - 5 * HOUR, start)).toBe(start - 2 * HOUR);
});

it("finds a walk that overlaps one still alive", () => {
  const now = created + 10_000;
  const never = () => false;
  expect(overlapsActive([booking], start + 15 * 60_000, 30, now, never)).toBe(true);
  expect(overlapsActive([booking], start + 30 * 60_000, 30, now, never)).toBe(false);
  expect(overlapsActive([{ ...booking, cancelled: { feeCents: 0 } }], start, 30, now, never)).toBe(false);
  expect(overlapsActive([booking], start, 30, now, () => true)).toBe(false);
});
