// Persone, recensioni e prezzi inventati.
export type Size = "small" | "medium" | "large";

export type Sitter = {
  id: string;
  name: string;
  /** Prezzo di 30 minuti, senza la commissione. */
  rateCents: number;
  /** null: appena iscritto, ancora senza voti. */
  rating: number | null;
  walks: number;
  metres: number;
  sizes: Size[];
  /** Giorni di lavoro: 0 è domenica. */
  days: number[];
  /** Ore di inizio e fine giornata. */
  from: number;
  to: number;
  /** Nella demo rifiuta sempre, così si vede anche quella strada. */
  declines?: boolean;
  about: string;
  reviews: { text: string; by: string }[];
};

export const sitters: Sitter[] = [
  {
    id: "marta",
    name: "Marta R.",
    rateCents: 1200,
    rating: 4.9,
    walks: 38,
    metres: 600,
    sizes: ["small", "medium", "large"],
    days: [1, 2, 3, 4, 5],
    from: 8,
    to: 19,
    about: "Walks in Parco Nord. Comfortable with dogs that pull.",
    reviews: [
      { text: "Sent a photo and told me he skipped water.", by: "Ana" },
      { text: "On time, calm with Rex.", by: "Paul" },
    ],
  },
  {
    id: "leo",
    name: "Leo B.",
    rateCents: 1100,
    rating: 4.8,
    walks: 21,
    metres: 1100,
    sizes: ["small", "medium", "large"],
    days: [0, 1, 2, 3, 4, 5, 6],
    from: 10,
    to: 20,
    about: "Long, quiet routes along the canal. Also walks on Sundays.",
    reviews: [{ text: "Nala came home tired and happy.", by: "Chiara" }],
  },
  {
    id: "ines",
    name: "Ines T.",
    rateCents: 1000,
    rating: null,
    walks: 0,
    metres: 900,
    sizes: ["small", "medium"],
    days: [1, 2, 3, 4, 5, 6],
    from: 8,
    to: 18,
    declines: true,
    about: "Just joined. Has two small dogs at home.",
    reviews: [],
  },
];

export const findSitter = (id: string | undefined) => sitters.find((s) => s.id === id);
