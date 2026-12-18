import { useDocumentTitle } from "@portfolio/ui";
import { Link } from "react-router-dom";
import { button, card } from "@/components/ui";
import { useStore } from "@/features/store";
import { STATUS_LABEL, useWalks } from "@/features/walks";
import { when } from "@/lib/format";

export function HomePage() {
  useDocumentTitle("Home — Trotto");
  const dog = useStore((s) => s.dog);
  const next = useWalks().upcoming[0];
  const about = [
    `${dog.size[0]!.toUpperCase()}${dog.size.slice(1)}`,
    dog.pulls && "pulls on the lead",
    dog.reacts && "reacts to dogs",
    dog.medicine && "takes medicine",
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="flex flex-col gap-3">
      <h1 className="text-3xl">Hi, Sam</h1>
      <section aria-labelledby="dog" className={card}>
        <h2 id="dog" className="text-lg">
          {dog.name}
        </h2>
        <p className="text-sm text-muted">{about}</p>
      </section>
      <section aria-labelledby="next" className={card}>
        <h2 id="next" className="text-lg">
          Next walk
        </h2>
        {next ? (
          <>
            <p className="text-sm">
              {when(next.startMs)} · {next.minutes} min
            </p>
            <p className="text-sm">{`${next.sitter.name} · ${STATUS_LABEL[next.status]}`}</p>
            <Link to={`/walks/${next.id}`} className={`${button()} mt-2`}>
              View walk
            </Link>
          </>
        ) : (
          <p className="text-sm">No walks booked yet.</p>
        )}
      </section>
      <Link to="/search" className={button(true)}>
        Book a walk
      </Link>
    </div>
  );
}
