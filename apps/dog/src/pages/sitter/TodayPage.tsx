import { useDocumentTitle } from "@portfolio/ui";
import { Link } from "react-router-dom";
import { card } from "@/components/ui";
import { rex, rexReplyBy, rexStart } from "@/data/walks";
import { useStore } from "@/features/store";
import { STATUS_LABEL, useWalks } from "@/features/walks";
import { dayLabel, firstName, timeLabel, when } from "@/lib/format";

export function TodayPage() {
  useDocumentTitle("Today — Trotto");
  const { dog, rex: answer } = useStore();
  const { walks, now } = useWalks();
  // Restano in lista le passeggiate da fare, quella in corso e quelle senza resoconto inviato.
  const mine = walks
    .filter(
      (w) => w.status === "confirmed" || w.status === "live" || (w.status === "done" && w.progress && !w.progress.sentAt),
    )
    .sort((a, b) => a.startMs - b.startMs);
  const rexLink = (status: string) => (
    <li>
      <Link to="/sitter/requests/rex" className={`${card} block text-sm`}>
        <span className="block font-semibold">
          {rex.name} · {when(rexStart(now))}
        </span>{" "}
        <span className="block">{status}</span>
      </Link>
    </li>
  );

  return (
    <div className="flex flex-col gap-3">
      <h1 className="text-3xl">Today</h1>
      <p className="text-[13px] text-muted">Demo: you play whichever sitter was booked.</p>
      <h2 className="text-lg">Your walks</h2>
      {mine.length === 0 && answer !== "accepted" && (
        <p className="text-sm">No walks yet. Switch side and book one to see it here.</p>
      )}
      <ul className="flex flex-col gap-3">
        {mine.map((walk) => (
          <li key={walk.id}>
            <Link to={`/sitter/walks/${walk.id}`} className={`${card} block text-sm`}>
              <span className="block font-semibold">
                {timeLabel(walk.startMs)} · {dog.name}
              </span>{" "}
              <span className="block">
                {dayLabel(walk.startMs)} · {walk.minutes} min · as {firstName(walk.sitter.name)}
              </span>{" "}
              <span className="block">{walk.status === "done" ? "Report to send" : STATUS_LABEL[walk.status]}</span>
            </Link>
          </li>
        ))}
        {answer === "accepted" && rexLink("Accepted")}
      </ul>
      {answer === "new" && (
        <>
          <h2 className="text-lg">New requests</h2>
          <ul>{rexLink(`Reply by ${when(rexReplyBy(now))}`)}</ul>
        </>
      )}
    </div>
  );
}
