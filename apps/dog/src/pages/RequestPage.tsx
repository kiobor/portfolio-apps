import { useState } from "react";
import { useDocumentTitle } from "@portfolio/ui";
import { Link, useNavigate } from "react-router-dom";
import { Message, button, card, textLink } from "@/components/ui";
import { findSitter } from "@/data/sitters";
import { freeUntil, lateFee, overlapsActive, priceOf, replyBy } from "@/features/booking/booking";
import { useRequest } from "@/features/search/useRequest";
import { useStore } from "@/features/store";
import { firstName, money, when } from "@/lib/format";

export function RequestPage() {
  useDocumentTitle("Check and send — Trotto");
  const { sitter, search, startMs, now, available, query } = useRequest();
  const { dog, bookings, book } = useStore();
  const navigate = useNavigate();
  const [meet, setMeet] = useState(false);
  // Appena inviata, la richiesta risulterebbe "sovrapposta" a se stessa prima di cambiare pagina.
  const [sent, setSent] = useState(false);

  if (!sitter || !available) {
    return (
      <Message title="Not available" to={`/search?${query}`} action="Find another time or sitter">
        <p>That walk cannot be requested any more.</p>
      </Message>
    );
  }

  const price = priceOf(sitter.rateCents, search.minutes);
  const first = firstName(sitter.name);
  const busy =
    !sent && overlapsActive(bookings, startMs, search.minutes, now, (id) => !!findSitter(id)?.declines);

  function send() {
    setSent(true);
    const booking = book({
      sitterId: sitter!.id,
      startMs,
      minutes: search.minutes,
      totalCents: price.total,
      meet,
    });
    navigate(`/walks/${booking.id}`);
  }

  return (
    <div className="flex flex-col gap-3">
      <Link to={`/sitters/${sitter.id}?${query}`} className={`${textLink} self-start`}>
        Back
      </Link>
      <h1 className="text-3xl">Check and send</h1>
      <div className={`${card} text-sm`}>
        <p>
          {dog.name} with {sitter.name}
        </p>
        <p>
          {when(startMs)} · {search.minutes} min
        </p>
        <p>Pick-up at home</p>
      </div>
      <dl className={`${card} grid grid-cols-[1fr_auto] gap-y-1 text-sm`}>
        <dt>Walk</dt>
        <dd>{money(price.walk)}</dd>
        <dt>Service fee</dt>
        <dd>{money(price.fee)}</dd>
        <dt className="font-bold">Total</dt>
        <dd className="font-bold">{money(price.total)}</dd>
      </dl>
      <div className={card}>
        <h2 className="text-lg">Cancellation</h2>
        <p className="text-sm">
          {now <= freeUntil(startMs)
            ? `Free until ${when(freeUntil(startMs))}. After that you pay ${money(lateFee(price.total))}.`
            : `The walk is less than 24 hours away: once ${first} accepts, cancelling costs ${money(lateFee(price.total))}.`}
        </p>
      </div>
      {busy ? (
        <>
          <p role="alert" className="font-semibold">
            {dog.name} already has a walk then.
          </p>
          <Link to="/walks" className={button()}>
            See walks
          </Link>
        </>
      ) : (
        <>
          <label className="flex min-h-11 items-center gap-3 text-sm">
            <input type="checkbox" checked={meet} onChange={(e) => setMeet(e.target.checked)} className="size-6 accent-forest" />
            Meet for free before the walk
          </label>
          <p className="text-sm">
            {first} has until {when(replyBy(now, startMs))} to reply.
          </p>
          <p className="text-[13px] text-muted">
            You pay after the walk. Demo: no card is asked and the reply arrives in a few seconds.
          </p>
          <button type="button" onClick={send} className={button(true)}>
            Send request
          </button>
        </>
      )}
    </div>
  );
}
