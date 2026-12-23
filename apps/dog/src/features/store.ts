import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { safeStorage } from "@portfolio/ui";
import type { Size } from "@/data/sitters";
import { rex, rexStart } from "@/data/walks";
import { REPLY_MS, priceOf, type Booking } from "@/features/booking/booking";
import type { EventKind, Run } from "@/features/walk/run";

export type Dog = {
  name: string;
  size: Size;
  pulls: boolean;
  reacts: boolean;
  medicine: boolean;
  notes: string;
  entry: string;
  vet: string;
};

/** Quello che il sitter deve sapere prima di uscire. */
export const warningsOf = (dog: Dog) =>
  [
    dog.pulls && "Pulls on the lead",
    dog.reacts && "Reacts to other dogs",
    dog.medicine && "Takes medicine",
    dog.notes,
  ].filter((warning): warning is string => !!warning);

const demoDog: Dog = {
  name: "Biscuit",
  size: "medium",
  pulls: true,
  reacts: false,
  medicine: false,
  notes: "Scared of scooters",
  entry: "Ring 3B, lead by the door",
  vet: "Studio Verde, 02 0000 0000",
};

type State = {
  dog: Dog;
  /** Dalla più recente alla più vecchia. */
  bookings: Booking[];
  saveDog: (dog: Dog) => void;
  book: (input: Omit<Booking, "id" | "createdAt" | "cancelled">) => Booking;
  cancel: (id: string, feeCents: number) => void;
  /** La passeggiata di Rex, dopo il sì del sitter. Fuori da `bookings`, che sono quelle di Sam. */
  rexWalk: Booking | null;
  rexDeclined: boolean;
  answerRex: (answer: "accepted" | "declined") => void;
  /** Il sitter rinuncia. */
  drop: (id: string) => void;
  startWalk: (id: string, simulated?: boolean) => void;
  logEvent: (id: string, kind: EventKind) => void;
  undoEvent: (id: string) => void;
  endWalk: (id: string) => void;
  /** Passeggiata chiusa per sbaglio, resoconto non ancora inviato. */
  resumeWalk: (id: string) => void;
  sendReport: (id: string, note: string) => void;
  rate: (id: string, stars: number) => void;
  reset: () => void;
};

export const useStore = create<State>()(
  persist(
    (set, get) => {
      const update = (id: string, change: (b: Booking) => Partial<Booking>) =>
        set((state) => {
          const patch = (b: Booking) => (b.id === id ? { ...b, ...change(b) } : b);
          return { bookings: state.bookings.map(patch), rexWalk: state.rexWalk && patch(state.rexWalk) };
        });
      const updateRun = (id: string, change: (run: Run) => Partial<Run>) =>
        update(id, (b) => (b.run ? { run: { ...b.run, ...change(b.run) } } : {}));

      return {
      dog: demoDog,
      bookings: [],
      saveDog: (dog) => set({ dog }),
      book: (input) => {
        const createdAt = Date.now();
        // Non randomUUID: manca quando si prova l'app da telefono via http sulla rete di casa.
        const id = `${createdAt.toString(36)}-${get().bookings.length}`;
        const booking = { ...input, id, createdAt };
        set((state) => ({ bookings: [booking, ...state.bookings] }));
        return booking;
      },
      cancel: (id, feeCents) => update(id, () => ({ cancelled: { feeCents } })),
      rexWalk: null,
      rexDeclined: false,
      answerRex: (answer) => {
        if (answer === "declined") return set({ rexDeclined: true });
        const now = Date.now();
        set({
          rexWalk: {
            id: "rex",
            sitterId: rex.sitterId,
            startMs: rexStart(now),
            minutes: rex.minutes,
            totalCents: priceOf(rex.rateCents, rex.minutes).total,
            meet: false,
            // Il sitter ha già risposto: la passeggiata nasce confermata.
            createdAt: now - REPLY_MS,
          },
        });
      },
      drop: (id) => update(id, () => ({ droppedAt: Date.now() })),
      startWalk: (id, simulated = false) => {
        const startedAt = Date.now();
        const events = simulated ? [] : [{ kind: "pickup" as const, at: startedAt }];
        update(id, () => ({ run: { startedAt, simulated, events } }));
      },
      logEvent: (id, kind) => updateRun(id, (run) => ({ events: [...run.events, { kind, at: Date.now() }] })),
      // Il ritiro del cane non si annulla: è l'inizio della passeggiata.
      undoEvent: (id) => updateRun(id, (run) => (run.events.length > 1 ? { events: run.events.slice(0, -1) } : {})),
      endWalk: (id) =>
        updateRun(id, (run) => {
          const endedAt = Date.now();
          return { endedAt, events: [...run.events, { kind: "home", at: endedAt }] };
        }),
      resumeWalk: (id) =>
        updateRun(id, (run) => ({ endedAt: undefined, events: run.events.filter((e) => e.kind !== "home") })),
      sendReport: (id, note) => updateRun(id, () => ({ note, sentAt: Date.now() })),
      rate: (id, rating) => update(id, () => ({ rating })),
      reset: () => set({ dog: demoDog, bookings: [], rexWalk: null, rexDeclined: false }),
      };
    },
    { name: "trotto-demo", storage: createJSONStorage(() => safeStorage) },
  ),
);
