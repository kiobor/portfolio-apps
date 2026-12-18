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
  expect(screen.getByText("The walk has started.")).toBeInTheDocument();
  expect(screen.queryByRole("link", { name: "Cancel this walk" })).not.toBeInTheDocument();
});

it("shows long distances in kilometres", () => {
  renderAt(`/search?${TUESDAY}`);
  expect(screen.getByText(/1\.1 km/)).toBeInTheDocument();
});
