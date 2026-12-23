import { useState } from "react";
import { useDocumentTitle } from "@portfolio/ui";
import { Link, Navigate, useParams } from "react-router-dom";
import { Message, button, card } from "@/components/ui";
import { OWNER, useSitterWalks } from "@/features/walks";
import { EVENT_LABEL } from "@/features/walk/run";
import { firstName, timeLabel } from "@/lib/format";

export function HelpPage({ side }: { side: "owner" | "sitter" }) {
  useDocumentTitle("Need help now? — Trotto");
  const { id } = useParams();
  const { walks } = useSitterWalks();
  const [called, setCalled] = useState("");
  const walk = walks.find((w) => w.id === id && (side === "sitter" || w.owner === OWNER));
  const back = side === "owner" ? `/walks/${id}` : `/sitter/walks/${id}`;

  if (!walk) return <Message title="Walk not found" to="/" action="Back to home" />;
  if (walk.status !== "live") return <Navigate to={back} replace />;

  const { dog } = walk;
  const person = side === "owner" ? firstName(walk.sitter.name) : walk.owner;
  const vet = dog.vet.split(",")[0]!.trim();
  const last = walk.progress?.events.at(-1);
  const call = (who: string) => setCalled(`Demo: nothing is dialled. In a real app this would call ${who}.`);

  return (
    <div className="flex flex-col gap-3">
      <h1 className="text-3xl">Need help now?</h1>
      <p>
        {dog.name} is out{side === "owner" ? ` with ${person}` : " with you"}.
      </p>
      <button type="button" onClick={() => call(person)} className={button(true)}>
        Call {person}
      </button>
      {vet ? (
        <button type="button" onClick={() => call(vet)} className={button()}>
          Call the vet: {vet}
        </button>
      ) : (
        <p className="text-sm">No vet saved for {dog.name}.</p>
      )}
      <p role="status" className="text-sm font-semibold">
        {called}
      </p>
      <div className={`${card} text-sm`}>
        <h2 className="text-lg">If {dog.name} is lost or hurt</h2>
        <p>Call {person} first, then the vet.</p>
        {last && (
          <p>
            Last update {timeLabel(last.at)}: {EVENT_LABEL[last.kind]}.
          </p>
        )}
      </div>
      <Link to={back} className={button()}>
        Back to the walk
      </Link>
    </div>
  );
}
