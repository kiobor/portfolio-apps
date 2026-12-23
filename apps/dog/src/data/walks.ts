import type { Dog } from "@/features/store";

const dog: Dog = {
  name: "Rex",
  size: "large",
  pulls: false,
  reacts: true,
  medicine: true,
  notes: "Medicine is due at 09:00",
  entry: "Via Verdi 8, second floor. Ring 2A, the medicine is on the table",
  vet: "Studio Isola, 02 0000 0000",
};

// Richiesta dimostrativa per il lato sitter. Persone, cane e indirizzo inventati.
export const rex = {
  dog,
  owner: "Paul",
  sitterId: "marta",
  area: "Isola, 800 m from you",
  minutes: 45,
  rateCents: 1200,
};

/** Sempre dopodomani alle 9, così la demo non mostra mai una data passata. */
export function rexStart(now: number) {
  const d = new Date(now);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 2, 9, 0).getTime();
}

/** Un giorno prima: la scadenza non si sposta in avanti mentre la si guarda. */
export const rexReplyBy = (now: number) => rexStart(now) - 86_400_000;
