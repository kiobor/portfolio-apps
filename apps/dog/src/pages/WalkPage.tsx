import { useEffect, useRef } from "react";
import { useDocumentTitle } from "@portfolio/ui";
import { Link, useParams } from "react-router-dom";
import { Message, button, card, textLink } from "@/components/ui";
import { cancelFee, freeUntil, lateFee, replyBy, type Status } from "@/features/booking/booking";
import { freeSitters, isBookable, toQuery, type Search } from "@/features/search/search";
import { useStore } from "@/features/store";
import { useWalks } from "@/features/walks";
import { firstName, money, timeLabel, when } from "@/lib/format";

type Walk = ReturnType<typeof useWalks>["walks"][number];

function headlineFor(status: Status, first: string) {
  return {
    pending: "Request sent",
    confirmed: `${first} said yes`,
    declined: `${first} didn't take this one`,
    cancelled: "Walk cancelled",
    done: "Walk done",
  }[status];
}

/** La stessa ricerca della prenotazione, per proporre altri sitter o un altro orario. */
function searchFor(walk: Walk): Search {
  const d = new Date(walk.startMs);
  const two = (n: number) => String(n).padStart(2, "0");
  return {
    day: `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`,
    time: timeLabel(walk.startMs),
    minutes: walk.minutes === 45 || walk.minutes === 60 ? walk.minutes : 30,
    sort: "rating",
  };
}

function Declined({ walk, now }: { walk: Walk; now: number }) {
  const size = useStore((s) => s.dog.size);
  const search = searchFor(walk);
  const others = isBookable(walk.startMs, now)
    ? freeSitters(search, size).filter((s) => s.id !== walk.sitterId)
    : [];
  return (
    <>
      <p>You have paid nothing.</p>
      <h2 className="text-lg">Also free at {search.time}</h2>
      {others.length === 0 && <p className="text-sm">Nobody else is free then.</p>}
      <ul className="flex flex-col gap-3">
        {others.map((sitter) => (
          <li key={sitter.id} className={`${card} relative`}>
            <Link to={`/sitters/${sitter.id}?${toQuery(search)}`} className="underline after:absolute after:inset-0">
              {sitter.name}
            </Link>
          </li>
        ))}
      </ul>
      <Link to={`/search?${toQuery(search)}`} className={button()}>
        Change time
      </Link>
    </>
  );
}

export function WalkPage() {
  const { id } = useParams();
  const { walks, now } = useWalks();
  const { dog, cancel } = useStore();
  const walk = walks.find((w) => w.id === id);
  const heading = useRef<HTMLHeadingElement>(null);
  const previous = useRef(walk?.status);
  const first = walk ? firstName(walk.sitter.name) : "";
  const headline = walk ? headlineFor(walk.status, first) : "Walk not found";
  useDocumentTitle(`${headline} — Trotto`);

  // Cambiando stato il pulsante che aveva il focus può sparire: lo riportiamo sul titolo.
  useEffect(() => {
    if (previous.current === walk?.status) return;
    previous.current = walk?.status;
    if (document.activeElement === document.body) heading.current?.focus();
  }, [walk?.status]);

  if (!walk) return <Message title="Walk not found" to="/walks" action="See your walks" />;

  return (
    <div className="flex flex-col gap-3">
      <h1 ref={heading} tabIndex={-1} className="text-3xl">
        {headline}
      </h1>
      {/* Sempre presente, così il cambio di stato viene annunciato. */}
      <p role="status" className="sr-only">
        {headline}
      </p>

      {walk.status === "pending" && (
        <>
          <p>
            {first} has until {when(replyBy(walk.createdAt, walk.startMs))} to reply.
          </p>
          <ol className={`${card} list-inside list-decimal text-sm`}>
            <li>Request sent: done</li>
            <li aria-current="step">Waiting for {first}</li>
            <li>Walk on {when(walk.startMs)}</li>
          </ol>
          <p className="text-[13px] text-muted">Demo: the reply arrives in a few seconds.</p>
          <button type="button" onClick={() => cancel(walk.id, 0)} className={button()}>
            Cancel request
          </button>
        </>
      )}

      {walk.status === "confirmed" && (
        <>
          <div className={`${card} text-sm`}>
            <p>
              {when(walk.startMs)} · {walk.minutes} min
            </p>
            <p>
              {dog.name} · {money(walk.totalCents)}
            </p>
            <p>{`Meet-and-greet: ${walk.meet ? "requested" : "not requested"}`}</p>
          </div>
          <p className="text-sm">{first} can now see how to get in.</p>
          {now >= walk.startMs ? (
            <p className="text-sm">The walk has started.</p>
          ) : (
            <>
              <p className="text-sm">
                {cancelFee(walk, "confirmed", now) === 0
                  ? `Free cancellation until ${when(freeUntil(walk.startMs))}.`
                  : `Cancelling now costs ${money(lateFee(walk.totalCents))}.`}
              </p>
              <Link to={`/walks/${walk.id}/cancel`} className={button()}>
                Cancel this walk
              </Link>
            </>
          )}
        </>
      )}

      {walk.status === "declined" && <Declined walk={walk} now={now} />}

      {walk.status === "cancelled" && (
        <>
          <p>
            {walk.cancelled!.feeCents === 0
              ? "You pay nothing."
              : `You pay ${money(walk.cancelled!.feeCents)} to ${first}.`}
          </p>
          <Link to="/search" className={textLink}>
            Book another walk
          </Link>
        </>
      )}

      {walk.status === "done" && (
        <>
          <p>
            {when(walk.startMs)} · {walk.minutes} min with {walk.sitter.name}.
          </p>
          <Link to="/search" className={textLink}>
            Book another walk
          </Link>
        </>
      )}
    </div>
  );
}
