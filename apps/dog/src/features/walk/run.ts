export type EventKind = "pickup" | "pee" | "poo" | "water" | "photo" | "home";

export const EVENT_LABEL: Record<EventKind, string> = {
  pickup: "Picked up",
  pee: "Pee",
  poo: "Poo",
  water: "Water",
  photo: "Photo added",
  home: "Back home",
};

export type WalkEvent = { kind: EventKind; at: number };

export type Run = {
  startedAt: number;
  /** Passeggiata riprodotta per la demo: eventi e fine si ricavano dall'ora. */
  simulated?: boolean;
  events: WalkEvent[];
  endedAt?: number;
  note?: string;
  sentAt?: number;
};

/** Quanto dura la riproduzione, qualunque sia la lunghezza della passeggiata. */
export const REPLAY_MS = 60_000;

const SCRIPT: [EventKind, share: number][] = [
  ["pickup", 0],
  ["pee", 0.2],
  ["water", 0.4],
  ["photo", 0.55],
  ["poo", 0.75],
  ["home", 1],
];

/** Lo stato della passeggiata in questo istante, con i minuti già camminati. */
export function progressOf(run: Run, minutes: number, now: number): Run & { elapsed: number } {
  if (!run.simulated) {
    const elapsed = Math.round(((run.endedAt ?? now) - run.startedAt) / 60_000);
    return { ...run, elapsed: Math.max(run.endedAt ? 1 : 0, elapsed) };
  }
  const share = Math.min(1, Math.max(0, (now - run.startedAt) / REPLAY_MS));
  const at = (part: number) => run.startedAt + part * minutes * 60_000;
  return {
    ...run,
    events: SCRIPT.filter(([, part]) => part <= share).map(([kind, part]) => ({ kind, at: at(part) })),
    elapsed: Math.round(share * minutes),
    ...(share === 1 && {
      endedAt: at(1),
      sentAt: at(1),
      note: "Good walk, one scooter, we crossed the road.",
    }),
  };
}

/** Passo tranquillo di un cane al guinzaglio. */
export const metresWalked = (minutes: number) => minutes * 70;
