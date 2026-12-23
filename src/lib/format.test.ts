import { describe, expect, test } from "vitest";

import { formatDate, formatDuration, formatHours } from "./format";

describe("formatDuration", () => {
  test("shows minutes under an hour", () => {
    expect(formatDuration(42 * 60)).toBe("42 min");
  });

  test("rounds to the nearest minute", () => {
    expect(formatDuration(89)).toBe("1 min");
    expect(formatDuration(91)).toBe("2 min");
  });

  test("shows hours and minutes from an hour up", () => {
    expect(formatDuration(65 * 60)).toBe("1 h 5 min");
    expect(formatDuration(2 * 3600)).toBe("2 h");
  });
});

describe("formatHours", () => {
  test("falls back to minutes under an hour", () => {
    expect(formatHours(40 * 60)).toBe("40 min");
  });

  test("shows hours to one decimal place", () => {
    expect(formatHours(5400)).toBe("1.5 h");
    expect(formatHours(12_240)).toBe("3.4 h");
  });
});

describe("formatDate", () => {
  test("shows weekday, month and day", () => {
    expect(formatDate(new Date(2026, 11, 21))).toBe("Mon, Dec 21");
  });
});
