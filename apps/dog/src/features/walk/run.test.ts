import { statusOf, type Booking } from "@/features/booking/booking";
import { progressOf, type Run } from "./run";

const t0 = new Date(2026, 11, 22, 12, 30).getTime();
const min = 60_000;
const booking: Booking = {
  id: "a",
  sitterId: "marta",
  startMs: t0,
  minutes: 30,
  totalCents: 1380,
  meet: false,
  createdAt: t0 - 100 * min,
};

it("replays a whole walk in a minute, on the walk's own clock", () => {
  const run: Run = { startedAt: t0, simulated: true, events: [] };
  const half = progressOf(run, 30, t0 + 30_000);
  expect(half.events.map((e) => e.kind)).toEqual(["pickup", "pee", "water"]);
  expect(half.events[1]?.at).toBe(t0 + 6 * min);
  expect(half.elapsed).toBe(15);
  expect(half.endedAt).toBeUndefined();

  const end = progressOf(run, 30, t0 + 90_000);
  expect(end.events.at(-1)?.kind).toBe("home");
  expect(end.endedAt).toBe(t0 + 30 * min);
  expect(end.sentAt).toBeDefined();
});

it("reads a walk run by the sitter as it was recorded", () => {
  const run: Run = { startedAt: t0, events: [{ kind: "pickup", at: t0 }] };
  expect(progressOf(run, 30, t0 + 18 * min)).toMatchObject({ elapsed: 18, events: run.events });
  expect(progressOf({ ...run, endedAt: t0 + 31 * min }, 30, t0 + 90 * min).elapsed).toBe(31);
});

it("knows a walk that is running, finished or given up by the sitter", () => {
  const run: Run = { startedAt: t0, events: [] };
  expect(statusOf({ ...booking, run }, false, t0 + min)).toBe("live");
  expect(statusOf({ ...booking, run: { ...run, endedAt: t0 + 30 * min } }, false, t0 + 31 * min)).toBe("done");
  expect(statusOf({ ...booking, droppedAt: t0 - min }, false, t0 + min)).toBe("dropped");
});
