// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import ReportItem from "./ReportItem";

function renderPage() {
  render(
    <MemoryRouter initialEntries={["/report"]}>
      <Routes>
        <Route path="/report" element={<ReportItem />} />
        <Route path="/dashboard" element={<p>Dashboard page</p>} />
      </Routes>
    </MemoryRouter>
  );
}

function fillForm() {
  fireEvent.change(screen.getByLabelText("Item name"), { target: { value: "Black wallet" } });
  fireEvent.change(screen.getByLabelText("Category"), { target: { value: "Accessories" } });
  fireEvent.change(screen.getByLabelText("Color"), { target: { value: "Black" } });
  fireEvent.change(screen.getByLabelText("Where?"), { target: { value: "Library" } });
  fireEvent.change(screen.getByLabelText("When?"), { target: { value: "2026-12-01" } });
  fireEvent.change(screen.getByLabelText("Description"), { target: { value: "Leather wallet with cards" } });
}

describe("ReportItem page", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("keeps the submit button disabled until every field is filled", () => {
    renderPage();
    const button = screen.getByRole("button", { name: "Submit report" });
    expect(button).toBeDisabled();
    fillForm();
    expect(button).toBeEnabled();
  });

  it("sends the report to the API and goes to the dashboard", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ id: 1 }), { status: 201 })
    );
    renderPage();
    fillForm();
    fireEvent.click(screen.getByRole("button", { name: "Submit report" }));

    await screen.findByText("Dashboard page");
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toMatch(/\/api\/items\/$/);
    expect(options.method).toBe("POST");
    expect(JSON.parse(options.body)).toMatchObject({ title: "Black wallet", report_type: "lost" });
  });

  it("shows the API's error message when the report is rejected", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ detail: "Event date cannot be in the future." }), { status: 422 })
    );
    renderPage();
    fillForm();
    fireEvent.click(screen.getByRole("button", { name: "Submit report" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Event date cannot be in the future.");
  });
});
