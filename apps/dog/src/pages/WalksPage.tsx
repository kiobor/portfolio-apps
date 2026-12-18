import { useDocumentTitle } from "@portfolio/ui";
import { Link } from "react-router-dom";
import { button, card } from "@/components/ui";
import { STATUS_LABEL, useWalks } from "@/features/walks";
import { when } from "@/lib/format";

export function WalksPage() {
  useDocumentTitle("Walks — Trotto");
  const { walks, upcoming, past } = useWalks();

  return (
    <div className="flex flex-col gap-3">
      <h1 className="text-3xl">Walks</h1>
      {walks.length === 0 && <p>No walks booked yet.</p>}
      {(
        [
          ["Coming up", upcoming],
          ["Past", past],
        ] as const
      ).map(
        ([title, list]) =>
          list.length > 0 && (
            <section key={title} className="flex flex-col gap-3">
              <h2 className="text-lg">{title}</h2>
              <ul className="flex flex-col gap-3">
                {list.map((walk) => (
                  <li key={walk.id}>
                    <Link to={`/walks/${walk.id}`} className={`${card} block text-sm`}>
                      <span className="block font-semibold">
                        {when(walk.startMs)} · {walk.sitter.name}
                      </span>{" "}
                      <span className="block">{STATUS_LABEL[walk.status]}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ),
      )}
      <Link to="/search" className={button(true)}>
        Book a walk
      </Link>
    </div>
  );
}
