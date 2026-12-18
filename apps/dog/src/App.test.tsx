import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { AppRoutes } from "./App";

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  );

it("opens on the owner side and switches to the sitter side", async () => {
  renderAt("/");
  expect(screen.getByRole("heading", { level: 1, name: "Hi, Sam" })).toBeInTheDocument();
  expect(screen.getByText("owner")).toBeInTheDocument();

  await userEvent.click(screen.getByRole("link", { name: /switch side/ }));
  expect(screen.getByRole("heading", { level: 1, name: "Today" })).toBeInTheDocument();
  expect(screen.getByText("sitter")).toBeInTheDocument();
});

it("shows a page for an unknown address", () => {
  renderAt("/nothing");
  expect(screen.getByRole("heading", { level: 1, name: "Page not found" })).toBeInTheDocument();
});
