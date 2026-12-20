
 // @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import "@testing-library/jest-dom/vitest";
import App from "./app";

vi.mock("./api", () => ({
  getItems: vi.fn().mockResolvedValue([]),

  getStatistics: vi.fn().mockResolvedValue({
    total_lost: 12,
    total_found: 8,
    total_resolved: 3,
  }),

  getMatchesForItems: vi.fn().mockResolvedValue({
    matches: [],
    failedItemIds: [],
  }),
}));

beforeEach(() => {
  window.history.pushState({}, "", "/");
});

afterEach(() => {
  cleanup();
});

describe("Frontend Navigation Tests", () => {
  it("displays the navigation links", () => {
    render(<App />);

    expect(screen.getAllByRole("link", { name: /home/i }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("link", { name: /dashboard/i }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("link", { name: /suggested matches/i }).length).toBeGreaterThan(0);
  });

 it("redirects unauthenticated users to login when clicking Dashboard", async () => {
  render(<App />);

  const dashboardLinks = screen.getAllByRole("link", {
    name: /dashboard/i,
  });

  fireEvent.click(dashboardLinks[0]);

  expect(
    await screen.findByRole("heading", { name: /welcome back/i })
  ).toBeInTheDocument();
});

  it("opens Suggested Matches when clicking its link", () => {
    render(<App />);

    const matchesLinks = screen.getAllByRole("link", {
      name: /suggested matches/i,
    });

    fireEvent.click(matchesLinks[0]);

    expect(
      screen.getByRole("heading", { name: /suggested matches/i })
    ).toBeInTheDocument();
  });
});

describe("Homepage Tests", () => {
  it("displays the homepage title", () => {
    render(<App />);

    expect(
      screen.getByRole("heading", { name: /lost something/i })
    ).toBeInTheDocument();
  });

  it("displays the statistics returned by the API", async () => {
    render(<App />);

    expect(await screen.findByText("Items reported lost")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "12" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "8" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "3" })).toBeInTheDocument();
  });
});
