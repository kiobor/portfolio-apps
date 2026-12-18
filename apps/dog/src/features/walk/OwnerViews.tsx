import { Link, useNavigate } from "react-router-dom";
import { Rating, button, card, textLink } from "@/components/ui";
import { findSitter } from "@/data/sitters";
import { overlapsActive, priceOf, replyBy } from "@/features/booking/booking";
import { freeSitters, isBookable, searchFor, toQuery } from "@/features/search/search";
import { useStore } from "@/features/store";
import type { Walk } from "@/features/walks";
import { dayLabel, distance, firstName, money, when } from "@/lib/format";
import { metresWalked } from "./run";
import { Photos, Route, Timeline } from "./WalkViews";

export function Live({ walk }: { walk: Walk }) {
  const { elapsed, events, simulated } = walk.progress!;
  const photo = events.filter((e) => e.kind === "photo").at(-1);
  return (
    <>
      <p>
        {elapsed} of {walk.minutes} min · with {firstName(walk.sitter.name)}
      </p>
      {simulated && <p className="text-[13px] text-muted">Demo: the walk replays in about a minute.</p>}
      <Route share={elapsed / walk.minutes} />
      <h2 className="text-lg">So far</h2>
      <Timeline events={events} />
      {photo && <Photos events={[photo]} />}
      <Link to={`/walks/${walk.id}/help`} className={button()}>
        Something wrong?
      </Link>
      {!simulated && (
        <Link to={`/sitter/walks/${walk.id}`} className={`${textLink} self-start`}>
          Demo: walk it as the sitter
        </Link>
      )}
    </>
  );
}

export function Report({ walk }: { walk: Walk }) {
  const rate = useStore((s) => s.rate);
  const first = firstName(walk.sitter.name);
  const { startedAt, elapsed, events, note, sentAt } = walk.progress!;
  if (!sentAt) return <p>{first} is writing the report.</p>;
  const photos = events.filter((e) => e.kind === "photo");
  return (
    <>
      <p>
        {dayLabel(startedAt)} · {elapsed} min · {distance(metresWalked(elapsed))}
      </p>
      {photos.length > 0 && <Photos events={photos} />}
      <Timeline events={events} />
      {note && (
        <figure className={card}>
          <blockquote className="text-sm">“{note}”</blockquote>
          <figcaption className="text-[13px] text-muted">{first}</figcaption>
        </figure>
      )}
      <fieldset>
        <legend className="mb-1 font-display text-lg italic">Rate this walk</legend>
        <div className="grid grid-cols-5 gap-1">
          {[1, 2, 3, 4, 5].map((stars) => (
            <label
              key={stars}
              className="flex min-h-11 items-center justify-center gap-1 rounded-pill border border-line bg-surface px-1 text-sm has-checked:border-forest has-checked:bg-forest-soft"
            >
              <input
                type="radio"
                name="rating"
                checked={walk.rating === stars}
                onChange={() => rate(walk.id, stars)}
                aria-label={`${stars} star${stars === 1 ? "" : "s"}`}
                className="accent-forest"
              />
              <span aria-hidden="true">{stars} ★</span>
            </label>
          ))}
        </div>
      </fieldset>
      <p aria-live="polite" className="text-sm">
        {walk.rating ? "Thanks for rating." : ""}
      </p>
      <Link to={`/sitters/${walk.sitterId}`} className={button(true)}>
        Book {first} again
      </Link>
    </>
  );
}

/** Il sitter ha rinunciato: si propone subito chi è libero alla stessa ora. */
export function Dropped({ walk, now }: { walk: Walk; now: number }) {
  const { dog, bookings, book, cancel } = useStore();
  const navigate = useNavigate();
  const search = searchFor(walk.startMs, walk.minutes);
  const busy = overlapsActive(bookings, walk.startMs, walk.minutes, now, (id) => !!findSitter(id)?.declines);
  const inTime = isBookable(walk.startMs, now);
  const replacement = inTime
    ? freeSitters(search, dog.size).find((s) => s.id !== walk.sitterId && !s.declines)
    : undefined;
  const total = replacement ? priceOf(replacement.rateCents, walk.minutes).total : 0;
  const difference = total - walk.totalCents;

  function ask() {
    const next = book({
      sitterId: replacement!.id,
      startMs: walk.startMs,
      minutes: walk.minutes,
      totalCents: total,
      meet: walk.meet,
    });
    navigate(`/walks/${next.id}`);
  }

  return (
    <>
      <p>
        {when(walk.startMs)} walk. You have paid nothing.
      </p>
      {busy ? (
        <p>
          You already have another walk then.{" "}
          <Link to="/walks" className={textLink}>
            See walks
          </Link>
        </p>
      ) : replacement ? (
        <section aria-labelledby="replacement" className={`${card} flex flex-col gap-2 text-sm`}>
          <h2 id="replacement" className="text-lg">
            {replacement.name} is free at the same time
          </h2>
          <p>
            <Rating sitter={replacement} /> · {distance(replacement.metres)}
          </p>
          <p>
            {difference === 0
              ? `${money(total)}, the same as before`
              : `${money(total)}, ${money(Math.abs(difference))} ${difference < 0 ? "less" : "more"} than before`}
          </p>
          <p>
            {firstName(replacement.name)} has until {when(replyBy(now, walk.startMs))} to reply. Nothing is booked until
            you ask.
          </p>
          <button type="button" onClick={ask} className={button(true)}>
            Ask {firstName(replacement.name)}
          </button>
          <Link to={`/sitters/${replacement.id}?${toQuery(search)}`} className={button()}>
            View profile
          </Link>
        </section>
      ) : (
        <p>{inTime ? "Nobody else is free then." : "It is too late to find another sitter for that time."}</p>
      )}
      {!busy && (
        <Link to={inTime ? `/search?${toQuery(search)}` : "/search"} className={button()}>
          {inTime ? "See other sitters" : "Find another time"}
        </Link>
      )}
      <button type="button" onClick={() => cancel(walk.id, 0)} className={button()}>
        Drop this walk
      </button>
    </>
  );
}
