import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { safeStorage } from "@portfolio/ui";
import type { Size } from "@/data/sitters";
import type { Booking } from "@/features/booking/booking";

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
  reset: () => void;
};

export const useStore = create<State>()(
  persist(
    (set, get) => ({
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
      cancel: (id, feeCents) =>
        set((state) => ({
          bookings: state.bookings.map((b) => (b.id === id ? { ...b, cancelled: { feeCents } } : b)),
        })),
      reset: () => set({ dog: demoDog, bookings: [] }),
    }),
    { name: "trotto-demo", storage: createJSONStorage(() => safeStorage) },
  ),
);
