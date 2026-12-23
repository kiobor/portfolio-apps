import { useRef, useState, type FormEvent } from "react";
import { useDocumentTitle } from "@portfolio/ui";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { Message, button, card } from "@/components/ui";
import { useStore } from "@/features/store";
import { useSitterWalks } from "@/features/walks";
import { when } from "@/lib/format";

const REASONS = ["I'm ill", "Something urgent", "Other"];

export function GiveUpPage() {
  useDocumentTitle("Can't make it? — Trotto");
  const { id } = useParams();
  const { walks } = useSitterWalks();
  const drop = useStore((s) => s.drop);
  const navigate = useNavigate();
  const [reason, setReason] = useState("");
  const [error, setError] = useState(false);
  const first = useRef<HTMLInputElement>(null);
  const walk = walks.find((w) => w.id === id);

  if (!walk) return <Message title="Walk not found" to="/sitter" action="Back to today" />;
  if (walk.status !== "confirmed") return <Navigate to={`/sitter/walks/${walk.id}`} replace />;

  function give(e: FormEvent) {
    e.preventDefault();
    if (!reason) {
      setError(true);
      first.current?.focus();
      return;
    }
    drop(walk!.id);
    navigate(`/sitter/walks/${walk!.id}`, { replace: true });
  }

  return (
    <form noValidate onSubmit={give} className="flex flex-col gap-3">
      <h1 className="text-3xl">Can't make it?</h1>
      <p>
        {walk.dog.name}, {when(walk.startMs)}
      </p>
      <fieldset aria-describedby={error ? "reason-error" : undefined}>
        <legend className="mb-1 font-display text-lg italic">Why?</legend>
        {REASONS.map((value, i) => (
          <label key={value} className="flex min-h-11 items-center gap-3 text-sm">
            <input
              ref={i === 0 ? first : undefined}
              type="radio"
              name="reason"
              checked={reason === value}
              onChange={() => {
                setReason(value);
                setError(false);
              }}
              className="size-6 accent-forest"
            />
            {value}
          </label>
        ))}
      </fieldset>
      {error && (
        <p id="reason-error" role="alert" className="text-sm font-semibold">
          Choose a reason.
        </p>
      )}
      <p className={`${card} text-sm`}>{walk.owner} is told now and offered another sitter.</p>
      <Link to={`/sitter/walks/${walk.id}`} className={button(true)}>
        Keep the walk
      </Link>
      <button type="submit" className={button()}>
        Give up this walk
      </button>
    </form>
  );
}
