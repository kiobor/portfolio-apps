// Richiesta dimostrativa per il lato sitter. Persone, cane e indirizzo inventati.
export const rex = {
  name: "Rex",
  size: "Large dog",
  warnings: ["Reacts to other dogs", "Takes medicine at 09:00"],
  area: "Isola, 800 m from you",
  address: "Via Verdi 8, second floor",
  entry: "Ring 2A, the medicine is on the table",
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
