import { afterEach, describe, expect, it, vi } from "vitest";
import { calculateJobAnalytics } from "./jobAnalytics";

describe("calculateJobAnalytics", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("calculates status counts and dashboard metrics", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-09-01T12:00:00.000Z"));

    const jobs = [
      { status: "Applied", interviewAt: "" },
      { status: "Interview", interviewAt: "2026-09-03T12:00:00.000Z" },
      { status: "Selected", interviewAt: "" },
      { status: "Rejected", interviewAt: "" },
    ];

    expect(calculateJobAnalytics(jobs)).toEqual({
      statusCounts: {
        Applied: 1,
        Interview: 1,
        Selected: 1,
        Rejected: 1,
      },
      totalJobs: 4,
      activePipeline: 2,
      upcomingInterviews: 1,
      responseRate: 75,
      offerRate: 25,
    });
  });

  it("returns zero rates and counts for an empty list", () => {
    expect(calculateJobAnalytics([])).toEqual({
      statusCounts: {
        Applied: 0,
        Interview: 0,
        Selected: 0,
        Rejected: 0,
      },
      totalJobs: 0,
      activePipeline: 0,
      upcomingInterviews: 0,
      responseRate: 0,
      offerRate: 0,
    });
  });
});
