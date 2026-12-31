import { describe, expect, test } from "vitest";

import {
  formatDate,
  formatDuration,
  formatFileSize,
  formatHours,
  titleFromFileName,
  toDateTimeLocal,
} from "./format";

describe("formatDuration", () => {
  test("shows minutes under an hour", () => {
    expect(formatDuration(42 * 60)).toBe("42 min");
  });

  test("shows recordings under half a minute as under a minute", () => {
    expect(formatDuration(5)).toBe("< 1 min");
    expect(formatDuration(30)).toBe("1 min");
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

describe("formatFileSize", () => {
  test("shows kilobytes under a megabyte, never 0 KB", () => {
    expect(formatFileSize(850 * 1024)).toBe("850 KB");
    expect(formatFileSize(10)).toBe("1 KB");
  });

  test("shows megabytes with one decimal", () => {
    expect(formatFileSize(42.5 * 1024 * 1024)).toBe("42.5 MB");
    expect(formatFileSize(500 * 1024 * 1024)).toBe("500 MB");
  });
});

describe("titleFromFileName", () => {
  test("drops the extension and turns separators into spaces", () => {
    expect(titleFromFileName("sprint-planning_v2.m4a")).toBe(
      "sprint planning v2",
    );
    expect(titleFromFileName("2026-12-31 10-00-00.mkv")).toBe(
      "2026 12 31 10 00 00",
    );
  });

  test("keeps dots inside the name", () => {
    expect(titleFromFileName("v1.2 review.mp3")).toBe("v1.2 review");
  });
});

describe("toDateTimeLocal", () => {
  test("formats local time with zero padding", () => {
    expect(toDateTimeLocal(new Date(2026, 0, 5, 9, 7))).toBe(
      "2026-01-05T09:07",
    );
  });
});
