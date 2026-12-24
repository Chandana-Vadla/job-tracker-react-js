import { describe, expect, it } from "vitest";
import {
  formatDisplayDate,
  normalizeJob,
  toOptionalDateInputValue,
} from "./jobModel";

describe("job date formatting", () => {
  it("uses a day-first display format", () => {
    expect(formatDisplayDate("2026-12-24T12:00:00")).toBe("24 Dec 2026");
  });

  it("normalizes optional interview dates for a date input", () => {
    expect(toOptionalDateInputValue("")).toBe("");
    expect(
      normalizeJob({
        applicationDate: "2026-12-24",
        interviewAt: "2026-12-25T10:30",
      }).interviewAt
    ).toBe("2026-12-25");
  });
});
