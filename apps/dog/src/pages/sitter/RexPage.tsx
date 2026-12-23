import { useDocumentTitle, useNow } from "@portfolio/ui";
import { Link } from "react-router-dom";
import { button, card, textLink } from "@/components/ui";
import { useFocusOnChange } from "@/components/useFocusOnChange";
import { rex, rexReplyBy, rexStart } from "@/data/walks";
import { priceOf } from "@/features/booking/booking";
import { useStore, warningsOf } from "@/features/store";
import { money, when } from "@/lib/format";

const TITLE = { new: `${rex.dog.name} wants a walk`, accepted: "Walk accepted", declined: "Request declined" };

export function RexPage() {
  const now = useNow(true, 30_000);
  const { rexWalk, rexDeclined, answerRex } = useStore();
  const answer = rexWalk ? "accepted" : rexDeclined ? "declined" : "new";
  const heading = useFocusOnChange(answer);
  const price = priceOf(rex.rateCents, rex.minutes);
  useDocumentTitle(`${TITLE[answer]} — Trotto`);

  return (
    <div className="flex flex-col gap-3">
      <Link to="/sitter" className={`${textLink} self-start`}>
        Back to today
      </Link>
      <h1 ref={heading} tabIndex={-1} className="text-3xl">
        {TITLE[answer]}
      </h1>
      <div key={answer} className="flex flex-col gap-3">
        {answer !== "declined" && (
          <>
            <p>
              {when(rexWalk?.startMs ?? rexStart(now))} · {rex.minutes} min
            </p>
            <div className={`${card} text-sm`}>
              <h2 className="text-lg">Large dog</h2>
              <ul className="list-inside list-disc">
                {warningsOf(rex.dog).map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            </div>
          </>
        )}
        {answer === "new" && (
          <>
            <div className={`${card} text-sm`}>
              <p>Area: {rex.area}</p>
              <p className="text-muted">Address and entry details after you accept.</p>
            </div>
            <dl className={`${card} grid grid-cols-[1fr_auto] gap-y-1 text-sm`}>
              <dt>Owner pays</dt>
              <dd>{money(price.total)}</dd>
              <dt className="font-bold">You earn</dt>
              <dd className="font-bold">{money(price.walk)}</dd>
            </dl>
            <p className="text-sm">Reply by {when(rexReplyBy(now))}.</p>
            <button type="button" onClick={() => answerRex("accepted")} className={button(true)}>
              Accept
            </button>
            <button type="button" onClick={() => answerRex("declined")} className={button()}>
              Decline
            </button>
          </>
        )}
        {answer === "accepted" && (
          <>
            <div className={`${card} text-sm`}>
              <h2 className="text-lg">How to get in</h2>
              <p>{rex.dog.entry}</p>
            </div>
            <Link to="/sitter/walks/rex" className={button(true)}>
              Go to the walk
            </Link>
          </>
        )}
        {answer === "declined" && <p>The owner is told. Nothing else to do.</p>}
      </div>
    </div>
  );
}
