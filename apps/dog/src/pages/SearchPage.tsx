import { useRef } from "react";
import { useDocumentTitle, useNow } from "@portfolio/ui";
import { Link, useSearchParams } from "react-router-dom";
import { Rating, button, card } from "@/components/ui";
import { priceOf } from "@/features/booking/booking";
import {
  LENGTHS,
  SORTS,
  TIMES,
  closestTimes,
  dayOptions,
  freeSitters,
  isBookable,
  parseSearch,
  startOf,
  toQuery,
  type Search,
} from "@/features/search/search";
import { useStore } from "@/features/store";
import { dayLabel, distance, money, when } from "@/lib/format";

const SORT_LABEL: Record<Search["sort"], string> = { rating: "Rating", price: "Price", distance: "Distance" };

const sittersCount = (n: number) => `${n} sitter${n === 1 ? "" : "s"}`;

function Select({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: [value: string, text: string][];
  onChange: (value: string) => void;
}) {
  return (
    <label className="flex min-w-0 flex-col gap-1 text-[13px] text-muted">
      {label}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 w-full rounded-pill border border-line bg-surface px-3 text-[15px] text-ink"
      >
        {options.map(([v, text]) => (
          <option key={v} value={v}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}

export function SearchPage() {
  useDocumentTitle("Find a sitter — Trotto");
  const [params, setParams] = useSearchParams();
  const now = useNow(true, 30_000);
  const size = useStore((s) => s.dog.size);
  const statusRef = useRef<HTMLParagraphElement>(null);
  const search = parseSearch(params, now);
  const update = (patch: Partial<Search>) => setParams(toQuery({ ...search, ...patch }), { replace: true });
  const tooSoon = !isBookable(startOf(search.day, search.time), now);
  const free = tooSoon ? [] : freeSitters(search, size);

  return (
    <div className="flex flex-col gap-3">
      <h1 className="text-3xl">Find a sitter</h1>
      <div className="grid grid-cols-2 gap-2">
        <Select
          label="Day"
          value={search.day}
          onChange={(day) => update({ day })}
          options={dayOptions(now).map((day) => [day, dayLabel(startOf(day, "12:00"))])}
        />
        <Select
          label="Time"
          value={search.time}
          onChange={(time) => update({ time })}
          options={TIMES.map((time) => [time, time])}
        />
        <Select
          label="Length"
          value={String(search.minutes)}
          onChange={(value) => update({ minutes: LENGTHS.find((m) => String(m) === value) ?? 30 })}
          options={LENGTHS.map((m) => [String(m), `${m} min`])}
        />
        <Select
          label="Sort by"
          value={search.sort}
          onChange={(value) => update({ sort: SORTS.find((s) => s === value) ?? "rating" })}
          options={SORTS.map((s) => [s, SORT_LABEL[s]])}
        />
      </div>
      <p ref={statusRef} role="status" tabIndex={-1} className="font-semibold">
        {tooSoon
          ? "That is less than two hours away"
          : free.length === 0
            ? "No sitter is free"
            : `${sittersCount(free.length)} free`}
      </p>
      {free.length > 0 ? (
        <>
          <p className="text-sm text-muted">Sitters who take {size} dogs.</p>
          <ul className="flex flex-col gap-3">
            {free.map((sitter) => (
              <li key={sitter.id} className={`${card} relative`}>
                <h2 className="text-lg">
                  {/* Il link copre la scheda, ma il suo nome resta solo il nome del sitter. */}
                  <Link to={`/sitters/${sitter.id}?${toQuery(search)}`} className="underline after:absolute after:inset-0">
                    {sitter.name}
                  </Link>
                </h2>
                <p className="text-sm">
                  <Rating sitter={sitter} /> · {distance(sitter.metres)}
                </p>
                <p className="text-sm">
                  <b>{money(priceOf(sitter.rateCents, search.minutes).total)}</b> total for {search.minutes} min
                </p>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <>
          <h2 className="text-lg">Closest free times</h2>
          {closestTimes(search, size, now).map((slot) => (
            <Link
              key={slot.day + slot.time}
              to={`/search?${toQuery({ ...search, day: slot.day, time: slot.time })}`}
              replace
              // Il link sparisce con il nuovo orario: il focus va al conteggio, non si perde.
              onClick={() => statusRef.current?.focus()}
              className={button()}
            >
              {when(startOf(slot.day, slot.time))} · {sittersCount(slot.count)}
            </Link>
          ))}
        </>
      )}
    </div>
  );
}
