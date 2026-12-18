import { useNow } from "@portfolio/ui";
import { useParams, useSearchParams } from "react-router-dom";
import { findSitter } from "@/data/sitters";
import { useStore } from "@/features/store";
import { isBookable, isFree, parseSearch, startOf, toQuery } from "./search";

/** Sitter e orario presi dall'indirizzo, per il profilo e per il riepilogo. */
export function useRequest() {
  const { sitterId } = useParams();
  const [params] = useSearchParams();
  const now = useNow(true);
  const size = useStore((s) => s.dog.size);
  const sitter = findSitter(sitterId);
  const search = parseSearch(params, now);
  // L'orario chiesto conta, non quello di ripiego: un link vecchio non deve prenotare un altro giorno.
  const asked = startOf(params.get("day") ?? search.day, params.get("time") ?? search.time);
  const startMs = startOf(search.day, search.time);
  const available =
    !!sitter &&
    asked === startMs &&
    isBookable(startMs, now) &&
    sitter.sizes.includes(size) &&
    isFree(sitter, startMs, search.minutes);
  return { sitter, search, startMs, now, available, query: toQuery(search) };
}
