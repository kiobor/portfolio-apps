import { useRef, useState, type FormEvent } from "react";
import { useDocumentTitle } from "@portfolio/ui";
import { Link, useParams } from "react-router-dom";
import { Message, button, card, textLink } from "@/components/ui";
import { useFocusOnChange } from "@/components/useFocusOnChange";
import { useStore } from "@/features/store";
import { useWalks, type Walk } from "@/features/walks";
import { EVENT_LABEL, type EventKind } from "@/features/walk/run";
import { Photos, Timeline } from "@/features/walk/WalkViews";
import { dayLabel, firstName, timeLabel } from "@/lib/format";

const CHECKS = ["Lead and harness checked", "Poo bags", "Water bottle"];
const LOG: EventKind[] = ["pee", "poo", "water", "photo"];

type Phase = "before" | "live" | "report" | "sent" | "dropped" | "replay" | "nothing";

function phaseOf(walk: Walk | undefined): Phase {
  if (walk?.status === "dropped") return "dropped";
  if (walk?.status === "confirmed") return "before";
  if (walk?.status === "live") return walk.progress!.simulated ? "replay" : "live";
  if (walk?.status === "done" && walk.progress) return walk.progress.sentAt ? "sent" : "report";
  return "nothing";
}

function Before({ walk, busy }: { walk: Walk; busy: boolean }) {
  const dog = useStore((s) => s.dog);
  const startWalk = useStore((s) => s.startWalk);
  const [ticked, setTicked] = useState<boolean[]>(CHECKS.map(() => false));
  const [error, setError] = useState(false);
  const boxes = useRef<(HTMLInputElement | null)[]>([]);
  const warnings = [
    dog.pulls && "Pulls on the lead",
    dog.reacts && "Reacts to other dogs",
    dog.medicine && "Takes medicine",
    dog.notes,
  ].filter(Boolean);

  function start() {
    const missing = ticked.indexOf(false);
    if (missing >= 0) {
      setError(true);
      boxes.current[missing]?.focus();
      return;
    }
    startWalk(walk.id);
  }

  return (
    <>
      <p>
        {dayLabel(walk.startMs)} · {walk.minutes} min · as {firstName(walk.sitter.name)}
      </p>
      <div className={`${card} text-sm`}>
        <h2 className="text-lg">How to get in</h2>
        <p>{dog.entry || "Nothing saved."}</p>
      </div>
      {warnings.length > 0 && (
        <div className={`${card} text-sm`}>
          <h2 className="text-lg">Good to know</h2>
          <ul className="list-inside list-disc">
            {warnings.map((warning) => (
              <li key={String(warning)}>{warning}</li>
            ))}
          </ul>
        </div>
      )}
      <fieldset aria-describedby={error ? "checks-error" : undefined}>
        <legend className="mb-1 font-display text-lg italic">Before you leave</legend>
        {CHECKS.map((check, i) => (
          <label key={check} className="flex min-h-11 items-center gap-3 text-sm">
            <input
              ref={(el) => {
                boxes.current[i] = el;
              }}
              type="checkbox"
              checked={ticked[i]}
              onChange={(e) => {
                setTicked(ticked.map((value, j) => (j === i ? e.target.checked : value)));
                setError(false);
              }}
              className="size-6 accent-forest"
            />
            {check}
          </label>
        ))}
      </fieldset>
      {error && (
        <p id="checks-error" role="alert" className="text-sm font-semibold">
          Tick the three checks first.
        </p>
      )}
      {busy ? (
        <p className="text-sm font-semibold">Another walk is in progress.</p>
      ) : (
        <>
          <p className="text-[13px] text-muted">Demo: you can start now, without waiting for the time.</p>
          <button type="button" onClick={start} className={button(true)}>
            Start walk
          </button>
        </>
      )}
      <Link to={`/sitter/walks/${walk.id}/cancel`} className={button()}>
        I can't make it
      </Link>
    </>
  );
}

function Logging({ walk }: { walk: Walk }) {
  const { logEvent, undoEvent, endWalk } = useStore();
  const status = useRef<HTMLParagraphElement>(null);
  const { elapsed, events } = walk.progress!;
  const last = events.at(-1)!;

  return (
    <>
      <p>
        {elapsed} of {walk.minutes} min
      </p>
      <div className="grid grid-cols-2 gap-2">
        {LOG.map((kind) => (
          <button key={kind} type="button" onClick={() => logEvent(walk.id, kind)} className={`${button()} min-h-20`}>
            {kind === "photo" ? "Photo" : EVENT_LABEL[kind]}
          </button>
        ))}
      </div>
      <p ref={status} role="status" tabIndex={-1} className="text-sm font-semibold">
        {/* La chiave fa riannunciare lo stesso evento registrato due volte. */}
        <span key={events.length}>
          {EVENT_LABEL[last.kind]}
          {last.kind === "pickup" || last.kind === "photo" ? "" : " logged"} at {timeLabel(last.at)}
        </span>
      </p>
      {events.length > 1 && (
        <button
          type="button"
          onClick={() => {
            undoEvent(walk.id);
            // Il pulsante può sparire: il focus resta sul messaggio che dice cosa è rimasto.
            status.current?.focus();
          }}
          className={button()}
        >
          Undo
        </button>
      )}
      <h2 className="text-lg">Log</h2>
      <Timeline events={events} />
      <Link to={`/sitter/walks/${walk.id}/help`} className={button()}>
        Report a problem
      </Link>
      <button type="button" onClick={() => endWalk(walk.id)} className={button(true)}>
        End walk
      </button>
      <Link to={`/walks/${walk.id}`} className={`${textLink} self-start`}>
        Demo: see what Sam sees
      </Link>
    </>
  );
}

function ReportForm({ walk, busy }: { walk: Walk; busy: boolean }) {
  const { sendReport, resumeWalk } = useStore();
  const [note, setNote] = useState("");
  const { elapsed, events } = walk.progress!;
  const photos = events.filter((e) => e.kind === "photo");
  const logged = events.filter((e) => e.kind !== "pickup" && e.kind !== "home" && e.kind !== "photo");

  function send(e: FormEvent) {
    e.preventDefault();
    sendReport(walk.id, note.trim());
  }

  return (
    <form onSubmit={send} className="flex flex-col gap-3">
      <p>
        {elapsed} min · {logged.map((event) => EVENT_LABEL[event.kind]).join(", ") || "nothing logged"} · {photos.length}{" "}
        {photos.length === 1 ? "photo" : "photos"}
      </p>
      {photos.length > 0 && <Photos events={photos} />}
      <label className="flex flex-col gap-1 text-[13px] text-muted">
        Note for Sam
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={300}
          rows={3}
          className="w-full rounded-tile border border-line bg-surface p-3 text-[15px] text-ink"
        />
      </label>
      <button type="submit" className={button(true)}>
        Send report
      </button>
      {!busy && (
        <button type="button" onClick={() => resumeWalk(walk.id)} className={button()}>
          Not finished? Resume the walk
        </button>
      )}
    </form>
  );
}

export function SitterWalkPage() {
  const { id } = useParams();
  const { walks } = useWalks();
  const dog = useStore((s) => s.dog);
  const walk = walks.find((w) => w.id === id);
  const phase = phaseOf(walk);
  const heading = useFocusOnChange(phase);
  const title = {
    before: walk ? `${dog.name} · ${timeLabel(walk.startMs)}` : "",
    live: `Walking ${dog.name}`,
    report: "How did it go?",
    sent: "Report sent",
    dropped: "You gave up this walk",
    replay: `${dog.name} is out`,
    nothing: "Nothing to do here",
  }[phase];
  useDocumentTitle(`${title} — Trotto`);

  if (!walk) return <Message title="Walk not found" to="/sitter" action="Back to today" />;

  return (
    <div className="flex flex-col gap-3">
      <Link to="/sitter" className={`${textLink} self-start`}>
        Back to today
      </Link>
      <h1 ref={heading} tabIndex={-1} className="text-3xl">
        {title}
      </h1>
      <div key={phase} className="flex flex-col gap-3">
        {phase === "before" && <Before walk={walk} busy={walks.some((w) => w.status === "live")} />}
        {phase === "live" && <Logging walk={walk} />}
        {phase === "report" && <ReportForm walk={walk} busy={walks.some((w) => w.status === "live")} />}
        {phase === "sent" && (
          <>
            <p>Sam can see it now.</p>
            <Link to={`/walks/${walk.id}`} className={button()}>
              See it as Sam
            </Link>
          </>
        )}
        {phase === "dropped" && (
          <>
            <p>Sam is told and offered another sitter.</p>
            <Link to={`/walks/${walk.id}`} className={button()}>
              See it as Sam
            </Link>
          </>
        )}
        {phase === "replay" && (
          <>
            <p>This walk is being replayed for the demo.</p>
            <Link to={`/walks/${walk.id}`} className={button()}>
              See it as Sam
            </Link>
          </>
        )}
        {phase === "nothing" && <p>This walk is not waiting for you.</p>}
      </div>
    </div>
  );
}
