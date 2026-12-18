import { card } from "@/components/ui";
import { timeLabel } from "@/lib/format";
import { EVENT_LABEL, type WalkEvent } from "./run";

export function Timeline({ events }: { events: WalkEvent[] }) {
  return (
    <ol className={`${card} text-sm`}>
      {events.map((event, i) => (
        <li key={i}>
          {timeLabel(event.at)} {EVENT_LABEL[event.kind]}
        </li>
      ))}
    </ol>
  );
}

/** Nella demo non ci sono foto vere: un'impronta disegnata al loro posto. */
export function Photos({ events }: { events: WalkEvent[] }) {
  return (
    <div className="flex flex-wrap gap-3">
      {events.map((event, i) => (
        <figure key={i} className={`${card} flex flex-col items-center gap-1`}>
          <svg aria-hidden="true" viewBox="0 0 48 48" className="size-16 fill-forest">
            <ellipse cx="24" cy="31" rx="11" ry="9" />
            <circle cx="10" cy="22" r="4.5" />
            <circle cx="18" cy="12" r="4.5" />
            <circle cx="30" cy="12" r="4.5" />
            <circle cx="38" cy="22" r="4.5" />
          </svg>
          <figcaption className="text-[13px] text-muted">Photo at {timeLabel(event.at)}</figcaption>
        </figure>
      ))}
    </div>
  );
}

/** Solo decorazione: quello che conta è scritto nell'elenco degli eventi. */
export function Route({ share }: { share: number }) {
  const path = "M14 96 C 40 40, 90 110, 130 60 S 220 20, 250 60 S 300 100, 306 40";
  return (
    <svg aria-hidden="true" viewBox="0 0 320 120" className={`${card} w-full shrink-0`} fill="none">
      <path d={path} className="stroke-line" strokeWidth="6" strokeLinecap="round" />
      <path
        d={path}
        pathLength={100}
        strokeDasharray={`${Math.min(100, Math.round(share * 100))} 100`}
        className="stroke-forest"
        strokeWidth="6"
        strokeLinecap="round"
      />
    </svg>
  );
}
