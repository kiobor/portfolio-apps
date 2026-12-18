import { useDocumentTitle } from "@portfolio/ui";
import { requests, todayWalks } from "@/data/walks";

export function TodayPage() {
  useDocumentTitle("Today — Trotto");
  return (
    <div className="flex flex-col gap-3">
      <h1 className="text-3xl">Today</h1>
      <ul className="flex flex-col gap-3">
        {todayWalks.map((walk) => (
          <li key={walk.time} className="rounded-card border border-line bg-surface p-4">
            <h2 className="text-lg">
              {walk.time} · {walk.dog}
            </h2>
            <p className="text-sm">
              {walk.minutes} min · {walk.area}
            </p>
          </li>
        ))}
      </ul>
      <h2 className="text-lg">New requests</h2>
      <ul className="flex flex-col gap-3">
        {requests.map((request) => (
          <li key={request.dog} className="rounded-card border border-line bg-surface p-4 text-sm">
            <p>
              {request.dog} · {request.when}
            </p>
            <p>Reply by {request.replyBy}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
