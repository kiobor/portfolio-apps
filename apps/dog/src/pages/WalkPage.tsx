import { useDocumentTitle } from "@portfolio/ui";
import { Link, useParams } from "react-router-dom";
import { Message, button, card, textLink } from "@/components/ui";
import { cancelFee, freeUntil, lateFee, replyBy, type Status } from "@/features/booking/booking";
import { freeSitters, isBookable, searchFor, toQuery } from "@/features/search/search";
import { useStore } from "@/features/store";
import { useWalks, type Walk } from "@/features/walks";
import { Dropped, Live, Report } from "@/features/walk/OwnerViews";
import { EVENT_LABEL } from "@/features/walk/run";
import { useFocusOnChange } from "@/components/useFocusOnChange";
import { firstName, money, when } from "@/lib/format";

function headlineFor(status: Status, first: string, dog: string) {
  return {
    pending: "Request sent",
    confirmed: `${first} said yes`,
    live: `${dog} is out`,
    dropped: `${first} can't make it`,
    declined: `${first} didn't take this one`,
    cancelled: "Walk cancelled",
    done: "Walk done",
  }[status];
}

function Declined({ walk, now }: { walk: Walk; now: number }) {
  const size = useStore((s) => s.dog.size);
  const search = searchFor(walk.startMs, walk.minutes);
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
  const { dog, cancel, startWalk } = useStore();
  const walk = walks.find((w) => w.id === id);
  const heading = useFocusOnChange(walk?.status);
  const first = walk ? firstName(walk.sitter.name) : "";
  const headline = walk ? headlineFor(walk.status, first, dog.name) : "Walk not found";
  useDocumentTitle(`${headline} — Trotto`);

  const latest = walk?.status === "live" ? walk.progress?.events.at(-1) : undefined;
  const busy = walks.some((w) => w.status === "live");

  if (!walk) return <Message title="Walk not found" to="/walks" action="See your walks" />;

  return (
    <div className="flex flex-col gap-3">
      <h1 ref={heading} tabIndex={-1} className="text-3xl">
        {headline}
      </h1>
      {/* Sempre presente, così cambi di stato e nuovi eventi vengono annunciati. */}
      <p role="status" className="sr-only">
        {latest ? EVENT_LABEL[latest.kind] : headline}
      </p>
      {/* La chiave evita che un pulsante dello stato precedente diventi, col focus, un altro comando. */}
      <div key={walk.status} className="flex flex-col gap-3">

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
            <p className="text-sm">The walk time has come, so it can no longer be cancelled.</p>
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

      {walk.status === "confirmed" && (
        <>
          {busy ? (
            <p className="text-sm">Another walk is in progress.</p>
          ) : (
            <button type="button" onClick={() => startWalk(walk.id, true)} className={button(true)}>
              Demo: play the walk now
            </button>
          )}
          <Link to={`/sitter/walks/${walk.id}`} className={`${textLink} self-start`}>
            Demo: walk it as the sitter
          </Link>
        </>
      )}

      {walk.status === "live" && <Live walk={walk} />}
      {walk.status === "dropped" && <Dropped walk={walk} now={now} />}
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

      {walk.status === "done" && walk.progress && <Report walk={walk} />}

      {walk.status === "done" && !walk.progress && (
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
    </div>
  );
}
