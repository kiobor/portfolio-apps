import { useDocumentTitle } from "@portfolio/ui";
import { dog, nextWalk } from "@/data/walks";

export function HomePage() {
  useDocumentTitle("Home — Trotto");
  return (
    <div className="flex flex-col gap-3">
      <h1 className="text-3xl">Hi, Sam</h1>
      <section aria-labelledby="dog" className="rounded-card border border-line bg-surface p-4">
        <h2 id="dog" className="text-lg">
          {dog.name}
        </h2>
        <p className="text-sm text-muted">{dog.about}</p>
      </section>
      <section aria-labelledby="next" className="rounded-card border border-line bg-surface p-4">
        <h2 id="next" className="text-lg">
          Next walk
        </h2>
        <p className="text-sm">
          {nextWalk.when} · {nextWalk.minutes} min
        </p>
        <p className="text-sm">
          {nextWalk.sitter} · {nextWalk.status}
        </p>
      </section>
    </div>
  );
}
