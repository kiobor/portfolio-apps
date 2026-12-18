import { closestTimes, freeSitters, isBookable, parseSearch, startOf, type Search } from "./search";

// Venerdì 18 dicembre 2026, ore 9:00.
const now = new Date(2026, 11, 18, 9, 0).getTime();
const tuesday: Search = { day: "2026-12-22", time: "12:30", minutes: 30, sort: "rating" };
const names = (search: Search, size: "small" | "medium" | "large" = "medium") =>
  freeSitters(search, size).map((s) => s.name);

it("defaults to tomorrow at 12:30", () => {
  expect(parseSearch(new URLSearchParams(), now)).toEqual({
    day: "2026-12-19",
    time: "12:30",
    minutes: 30,
    sort: "rating",
  });
});

it("ignores values it does not know, including past days", () => {
  const garbage = new URLSearchParams("day=2020-01-01&time=99:99&min=7&sort=banana");
  expect(parseSearch(garbage, now)).toEqual(parseSearch(new URLSearchParams(), now));
});

it("lists who is free, best rated first and new sitters last", () => {
  expect(names(tuesday)).toEqual(["Marta R.", "Leo B.", "Ines T."]);
});

it("sorts by price or distance", () => {
  expect(names({ ...tuesday, sort: "price" })).toEqual(["Ines T.", "Leo B.", "Marta R."]);
  expect(names({ ...tuesday, sort: "distance" })).toEqual(["Marta R.", "Ines T.", "Leo B."]);
});

it("leaves out sitters who do not take the dog's size", () => {
  expect(names(tuesday, "large")).toEqual(["Marta R.", "Leo B."]);
});

it("follows each sitter's days and hours", () => {
  expect(names({ ...tuesday, day: "2026-12-20" })).toEqual(["Leo B."]);
  expect(names({ ...tuesday, time: "07:00" })).toEqual([]);
});

it("does not take walks less than two hours ahead", () => {
  expect(isBookable(startOf("2026-12-18", "10:30"), now)).toBe(false);
  expect(isBookable(startOf("2026-12-18", "11:00"), now)).toBe(true);
});

it("suggests the closest free time before and after an empty one", () => {
  const empty: Search = { ...tuesday, day: "2026-12-19", time: "07:00" };
  expect(closestTimes(empty, "medium", now)).toEqual([
    { day: "2026-12-19", time: "08:00", count: 1 },
    { day: "2026-12-18", time: "19:30", count: 1 },
  ]);
});
