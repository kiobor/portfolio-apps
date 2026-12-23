import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { AppRoutes } from "./App";
import { useStore } from "@/features/store";
import { startOf } from "@/features/search/search";

const renderAt = (path: string) => {
  render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  );
  return userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
};
const title = (name: string | RegExp) => screen.getByRole("heading", { level: 1, name });
const sitterReplies = () => act(() => vi.advanceTimersByTime(10_000));
const TUESDAY = "day=2026-12-22&time=12:30&min=30";

/** Una passeggiata con Marta già confermata, che inizia quando dice il test. */
const confirmedWalk = (day: string, time: string) =>
  useStore.setState({
    bookings: [
      {
        id: "w1",
        sitterId: "marta",
        startMs: startOf(day, time),
        minutes: 30,
        totalCents: 1380,
        meet: false,
        createdAt: Date.now() - 60_000,
      },
    ],
  });

it("opens on the owner side and switches to the sitter side", async () => {
  const user = renderAt("/");
  expect(title("Hi, Sam")).toBeInTheDocument();
  expect(screen.getByText("owner")).toBeInTheDocument();

  await user.click(screen.getByRole("link", { name: /switch side/ }));
  expect(title("Today")).toBeInTheDocument();
  expect(screen.getByText("sitter")).toBeInTheDocument();
});

it("shows a page for an unknown address", () => {
  renderAt("/nothing");
  expect(title("Page not found")).toBeInTheDocument();
});

it("moves focus to the new heading after navigating", async () => {
  const user = renderAt("/");
  await user.click(screen.getByRole("link", { name: "Book a walk" }));
  expect(title("Find a sitter")).toHaveFocus();
});

it("books a walk from home to the sitter's yes", async () => {
  const user = renderAt("/");
  expect(screen.getByText("No walks booked yet.")).toBeInTheDocument();
  await user.click(screen.getByRole("link", { name: "Book a walk" }));
  await user.selectOptions(screen.getByLabelText("Day"), "2026-12-22");
  expect(screen.getByRole("status")).toHaveTextContent("3 sitters free");

  await user.click(screen.getByRole("link", { name: "Marta R." }));
  await user.click(screen.getByRole("link", { name: "Request Tue 22 Dec, 12:30" }));
  expect(screen.getByText("€13.80")).toBeInTheDocument();
  expect(screen.getByText(/Free until Mon 21 Dec, 12:30/)).toBeInTheDocument();

  await user.click(screen.getByLabelText("Meet for free before the walk"));
  await user.click(screen.getByRole("button", { name: "Send request" }));
  expect(title("Request sent")).toBeInTheDocument();

  sitterReplies();
  expect(title("Marta said yes")).toBeInTheDocument();
  expect(screen.getByRole("status")).toHaveTextContent("Marta said yes");
  expect(screen.getByText("Meet-and-greet: requested")).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Home" }));
  expect(screen.getByText("Marta R. · Confirmed")).toBeInTheDocument();
});

it("offers other sitters when one says no", async () => {
  const user = renderAt(`/request/ines?${TUESDAY}`);
  await user.click(screen.getByRole("button", { name: "Send request" }));
  sitterReplies();

  expect(title("Ines didn't take this one")).toBeInTheDocument();
  expect(screen.getByText("You have paid nothing.")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Marta R." })).toBeInTheDocument();
  expect(screen.queryByRole("link", { name: "Ines T." })).not.toBeInTheDocument();
});

it("cancels a pending request for free", async () => {
  const user = renderAt(`/request/marta?${TUESDAY}`);
  await user.click(screen.getByRole("button", { name: "Send request" }));
  await user.click(screen.getByRole("button", { name: "Cancel request" }));

  expect(title("Walk cancelled")).toHaveFocus();
  expect(screen.getByText("You pay nothing.")).toBeInTheDocument();
});

it("cancels a confirmed walk for free before the deadline", async () => {
  confirmedWalk("2026-12-22", "12:30");
  const user = renderAt("/walks/w1");
  await user.click(screen.getByRole("link", { name: "Cancel this walk" }));
  expect(screen.getByText(/Free until Mon 21 Dec, 12:30/)).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Cancel the walk" }));

  expect(title("Walk cancelled")).toBeInTheDocument();
  expect(screen.getByText("You pay nothing.")).toBeInTheDocument();
});

it("shows the cost before cancelling late, and charges exactly that", async () => {
  confirmedWalk("2026-12-18", "15:00");
  const user = renderAt("/walks/w1/cancel");
  expect(screen.getByText(/The free period ended/)).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Cancel and pay €6.90" }));

  expect(title("Walk cancelled")).toBeInTheDocument();
  expect(screen.getByText("You pay €6.90 to Marta.")).toBeInTheDocument();
  expect(useStore.getState().bookings[0]?.cancelled).toEqual({ feeCents: 690 });
});

it("says up front when a walk is too close for free cancellation", () => {
  renderAt("/request/marta?day=2026-12-18&time=15:00&min=30");
  expect(screen.getByText(/less than 24 hours away.*€6\.90/)).toBeInTheDocument();
});

it("does not let the same dog be booked twice", () => {
  confirmedWalk("2026-12-22", "12:30");
  renderAt(`/request/leo?${TUESDAY}`);
  expect(screen.getByRole("alert")).toHaveTextContent("Biscuit already has a walk then.");
  expect(screen.queryByRole("button", { name: "Send request" })).not.toBeInTheDocument();
});

it("offers the closest times when nobody is free", async () => {
  const user = renderAt("/search?day=2026-12-22&time=07:00");
  expect(screen.getByRole("status")).toHaveTextContent("No sitter is free");
  await user.click(screen.getByRole("link", { name: /Tue 22 Dec, 08:00/ }));
  expect(screen.getByRole("status")).toHaveTextContent("2 sitters free");
});

it("refuses a time the sitter does not work, even from a link", () => {
  renderAt("/request/marta?day=2026-12-20&time=12:30&min=30");
  expect(title("Not available")).toBeInTheDocument();
});

it("saves the dog, asks for a name and narrows the search by size", async () => {
  const user = renderAt("/dog");
  await user.clear(screen.getByLabelText("Name"));
  await user.click(screen.getByRole("button", { name: "Save" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Give your dog a name.");
  expect(screen.getByLabelText("Name")).toHaveFocus();

  await user.type(screen.getByLabelText("Name"), "Rex");
  await user.click(screen.getByLabelText("Large"));
  await user.click(screen.getByRole("button", { name: "Save" }));
  expect(screen.getByRole("status")).toHaveTextContent("Saved");

  await user.click(screen.getByRole("button", { name: "Home" }));
  expect(screen.getByRole("heading", { name: "Rex" })).toBeInTheDocument();
  await user.click(screen.getByRole("link", { name: "Book a walk" }));
  expect(screen.queryByRole("link", { name: "Ines T." })).not.toBeInTheDocument();
});

it("lists walks and resets the demo", async () => {
  confirmedWalk("2026-12-22", "12:30");
  const user = renderAt("/walks");
  expect(screen.getByRole("link", { name: /Tue 22 Dec, 12:30 · Marta R\./ })).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "My dog" }));
  await user.click(screen.getByRole("button", { name: "Reset demo data" }));
  await user.click(screen.getByRole("button", { name: "Walks" }));
  expect(screen.getByText("No walks booked yet.")).toBeInTheDocument();
});

it("no longer offers to cancel a walk that has started", () => {
  confirmedWalk("2026-12-18", "08:45");
  renderAt("/walks/w1/cancel");
  expect(title("Marta said yes")).toBeInTheDocument();
  expect(screen.getByText(/can no longer be cancelled/)).toBeInTheDocument();
  expect(screen.queryByRole("link", { name: "Cancel this walk" })).not.toBeInTheDocument();
});

it("shows long distances in kilometres", () => {
  renderAt(`/search?${TUESDAY}`);
  expect(screen.getByText(/1\.1 km/)).toBeInTheDocument();
});

const wait = (seconds: number) => act(() => vi.advanceTimersByTime(seconds * 1000));

it("plays a walk for the owner, ending with a report to rate", async () => {
  confirmedWalk("2026-12-22", "12:30");
  const user = renderAt("/walks/w1");
  await user.click(screen.getByRole("button", { name: "Demo: play the walk now" }));
  expect(title("Biscuit is out")).toHaveFocus();

  wait(30);
  expect(screen.getByText(/15 of 30 min/)).toBeInTheDocument();
  expect(screen.getByRole("status")).toHaveTextContent("Water");

  wait(40);
  expect(title("Walk done")).toBeInTheDocument();
  expect(screen.getByText(/30 min · 2\.1 km/)).toBeInTheDocument();
  await user.click(screen.getByLabelText("5 stars"));
  expect(screen.getByText("Thanks for rating.")).toBeInTheDocument();
  expect(useStore.getState().bookings[0]?.rating).toBe(5);
});

it("offers help while the dog is out", async () => {
  confirmedWalk("2026-12-22", "12:30");
  const user = renderAt("/walks/w1");
  await user.click(screen.getByRole("button", { name: "Demo: play the walk now" }));
  await user.click(screen.getByRole("link", { name: "Something wrong?" }));
  expect(title("Need help now?")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Call Marta" }));
  expect(screen.getByRole("status")).toHaveTextContent("nothing is dialled");
});

it("lets the sitter run a walk and send the report the owner reads", async () => {
  confirmedWalk("2026-12-22", "12:30");
  const user = renderAt("/sitter");
  await user.click(screen.getByRole("link", { name: /Biscuit/ }));

  await user.click(screen.getByRole("button", { name: "Start walk" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Tick the three checks first.");
  for (const check of ["Lead and harness checked", "Poo bags", "Water bottle"]) {
    await user.click(screen.getByLabelText(check));
  }
  await user.click(screen.getByRole("button", { name: "Start walk" }));
  expect(title("Walking Biscuit")).toHaveFocus();

  await user.click(screen.getByRole("button", { name: "Photo" }));
  expect(screen.getByRole("status")).toHaveTextContent("Photo added at");
  await user.click(screen.getByRole("button", { name: "Undo" }));
  await user.click(screen.getByRole("button", { name: "Pee" }));
  await user.click(screen.getByRole("button", { name: "Water" }));
  await user.click(screen.getByRole("button", { name: "Undo" }));
  expect(useStore.getState().bookings[0]?.run?.events.map((e) => e.kind)).toEqual(["pickup", "pee"]);
  await user.click(screen.getByRole("button", { name: "End walk" }));

  expect(title("How did it go?")).toBeInTheDocument();
  await user.type(screen.getByLabelText("Note for Sam"), "Calm all the way.");
  await user.click(screen.getByRole("button", { name: "Send report" }));
  expect(title("Report sent")).toBeInTheDocument();

  await user.click(screen.getByRole("link", { name: "See it as Sam" }));
  expect(title("Walk done")).toBeInTheDocument();
  expect(screen.getByText(/Calm all the way\./)).toBeInTheDocument();
});

it("tells the owner the report is still being written", () => {
  confirmedWalk("2026-12-22", "12:30");
  useStore.getState().startWalk("w1");
  useStore.getState().endWalk("w1");
  renderAt("/walks/w1");
  expect(screen.getByText("Marta is writing the report.")).toBeInTheDocument();
});

it("does not start a second walk while one is running", async () => {
  confirmedWalk("2026-12-22", "12:30");
  const [first] = useStore.getState().bookings;
  useStore.setState({ bookings: [first!, { ...first!, id: "w2", startMs: startOf("2026-12-23", "12:30") }] });
  useStore.getState().startWalk("w1");
  renderAt("/sitter/walks/w2");
  expect(screen.getByText("Another walk is in progress.")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Start walk" })).not.toBeInTheDocument();
});

it("offers a replacement when the sitter gives up, and asks them", async () => {
  confirmedWalk("2026-12-22", "12:30");
  const user = renderAt("/sitter/walks/w1/cancel");
  await user.click(screen.getByRole("button", { name: "Give up this walk" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Choose a reason.");
  await user.click(screen.getByLabelText("I'm ill"));
  await user.click(screen.getByRole("button", { name: "Give up this walk" }));
  expect(title("You gave up this walk")).toBeInTheDocument();

  await user.click(screen.getByRole("link", { name: "See it as Sam" }));
  expect(title("Marta can't make it")).toBeInTheDocument();
  expect(screen.getByText("Leo B. is free at the same time")).toBeInTheDocument();
  expect(screen.getByText("€12.65, €1.15 less than before")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Ask Leo" }));
  expect(title("Request sent")).toBeInTheDocument();
  expect(useStore.getState().bookings.map((b) => b.sitterId)).toEqual(["leo", "marta"]);
});

it("lets the owner drop a walk the sitter gave up", async () => {
  confirmedWalk("2026-12-22", "12:30");
  useStore.getState().drop("w1");
  const user = renderAt("/walks/w1");
  await user.click(screen.getByRole("button", { name: "Drop this walk" }));
  expect(title("Walk cancelled")).toBeInTheDocument();
  expect(screen.getByText("You pay nothing.")).toBeInTheDocument();
});

it("shows the sitter the address only after accepting a request", async () => {
  const user = renderAt("/sitter");
  await user.click(screen.getByRole("link", { name: /Rex/ }));
  expect(title("Rex wants a walk")).toBeInTheDocument();
  expect(screen.getByText("€18.00")).toBeInTheDocument();
  expect(screen.queryByText(/Via Verdi/)).not.toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Accept" }));
  expect(title("Walk accepted")).toHaveFocus();
  expect(screen.getByText(/Via Verdi/)).toBeInTheDocument();
});

it("lets the sitter run an accepted request to the report, away from the owner's walks", async () => {
  const user = renderAt("/sitter/requests/rex");
  await user.click(screen.getByRole("button", { name: "Accept" }));
  await user.click(screen.getByRole("link", { name: "Back to today" }));
  await user.click(screen.getByRole("link", { name: /Rex/ }));
  for (const box of screen.getAllByRole("checkbox")) await user.click(box);
  await user.click(screen.getByRole("button", { name: "Start walk" }));
  expect(title("Walking Rex")).toHaveFocus();
  await user.click(screen.getByRole("button", { name: "Water" }));
  await user.click(screen.getByRole("button", { name: "End walk" }));
  await user.type(screen.getByLabelText("Note for Paul"), "All good");
  await user.click(screen.getByRole("button", { name: "Send report" }));
  expect(screen.getByText("Paul can see it now.")).toBeInTheDocument();
  expect(screen.queryByRole("link", { name: /Sam/ })).not.toBeInTheDocument();
  expect(useStore.getState().rexWalk?.run?.events.map((e) => e.kind)).toEqual(["pickup", "water", "home"]);
  expect(useStore.getState().bookings).toEqual([]);
});

it("lets the sitter decline a request", async () => {
  const user = renderAt("/sitter/requests/rex");
  await user.click(screen.getByRole("button", { name: "Decline" }));
  expect(title("Request declined")).toBeInTheDocument();
  await user.click(screen.getByRole("link", { name: "Back to today" }));
  expect(screen.queryByRole("link", { name: /Rex/ })).not.toBeInTheDocument();
});

it("puts the walk in progress first on the home screen", () => {
  confirmedWalk("2026-12-23", "12:30");
  const [first] = useStore.getState().bookings;
  useStore.setState({ bookings: [first!, { ...first!, id: "w2", startMs: startOf("2026-12-22", "12:30") }] });
  useStore.getState().startWalk("w1");
  renderAt("/");
  expect(screen.getByText("Marta R. · In progress")).toBeInTheDocument();
});

it("keeps a walk the sitter gave up on the home screen until it is replaced", async () => {
  confirmedWalk("2026-12-22", "12:30");
  useStore.getState().drop("w1");
  const user = renderAt("/");
  expect(screen.getByText("Marta R. · Sitter cancelled")).toBeInTheDocument();
  await user.click(screen.getByRole("link", { name: "View walk" }));
  await user.click(screen.getByRole("button", { name: "Ask Leo" }));
  await user.click(screen.getByRole("button", { name: "Home" }));
  expect(screen.getByText(/^Leo B\. ·/)).toBeInTheDocument();
  expect(screen.queryByText(/Sitter cancelled/)).not.toBeInTheDocument();
});

it("says it is too late to replace a walk whose time has passed", () => {
  confirmedWalk("2026-12-18", "08:00");
  useStore.getState().drop("w1");
  renderAt("/walks/w1");
  expect(screen.getByText("It is too late to find another sitter for that time.")).toBeInTheDocument();
});

it("lets the sitter resume a walk ended by mistake", async () => {
  confirmedWalk("2026-12-22", "12:30");
  useStore.getState().startWalk("w1");
  const user = renderAt("/sitter/walks/w1");
  await user.click(screen.getByRole("button", { name: "End walk" }));
  await user.click(screen.getByRole("button", { name: "Not finished? Resume the walk" }));
  expect(title("Walking Biscuit")).toBeInTheDocument();
  expect(useStore.getState().bookings[0]?.run?.events.map((e) => e.kind)).toEqual(["pickup"]);
});

it("dates the report on the day walked and books the same sitter again", () => {
  confirmedWalk("2026-12-22", "12:30");
  useStore.getState().startWalk("w1");
  useStore.getState().endWalk("w1");
  useStore.getState().sendReport("w1", "");
  renderAt("/walks/w1");
  expect(screen.getByText(/18 Dec · 1 min/)).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Book Marta again" })).toHaveAttribute("href", "/sitters/marta");
});
