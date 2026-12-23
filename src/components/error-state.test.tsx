import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { ErrorState } from "./error-state";

beforeEach(() => {
  // The component logs the error; keep the test output clean.
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

test("retries when the button is clicked", () => {
  const retry = vi.fn();
  render(<ErrorState error={new Error("boom")} retry={retry} />);

  fireEvent.click(screen.getByRole("button", { name: "Try again" }));

  expect(retry).toHaveBeenCalledOnce();
});

test("logs the error", () => {
  const error = new Error("boom");
  render(<ErrorState error={error} retry={() => {}} />);

  expect(console.error).toHaveBeenCalledWith(error);
});

test("shows the server error reference when there is one", () => {
  const error = Object.assign(new Error("boom"), { digest: "abc123" });
  render(<ErrorState error={error} retry={() => {}} />);

  expect(screen.getByText("Reference: abc123")).toBeDefined();
});

test("doesn't show the error message itself", () => {
  render(<ErrorState error={new Error("secret detail")} retry={() => {}} />);

  expect(screen.queryByText(/secret detail/)).toBeNull();
});
