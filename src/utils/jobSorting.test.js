import { describe, expect, it } from "vitest";
import { sortJobs } from "./jobSorting";

const jobs = [
  {
    id: 1,
    company: "Acme",
    role: "Product Designer",
    status: "Rejected",
    applicationDate: "2026-08-15",
    interviewAt: "",
    updatedAt: "2026-08-20T10:00:00.000Z",
  },
  {
    id: 2,
    company: "Beta",
    role: "Frontend Developer",
    status: "Applied",
    applicationDate: "2026-09-20",
    interviewAt: "2026-10-05T09:00:00.000Z",
    updatedAt: "2026-09-25T10:00:00.000Z",
  },
  {
    id: 3,
    company: "Zeta",
    role: "Backend Developer",
    status: "Selected",
    applicationDate: "2026-09-10",
    interviewAt: "2026-09-18T12:00:00.000Z",
    updatedAt: "2026-09-21T10:00:00.000Z",
  },
  {
    id: 4,
    company: "Delta",
    role: "UI Engineer",
    status: "Interview",
    applicationDate: "2026-10-01",
    interviewAt: "2026-10-03T08:30:00.000Z",
    updatedAt: "2026-10-02T10:00:00.000Z",
  },
];

describe("sortJobs", () => {
  it("sorts recently updated jobs first by default", () => {
    expect(sortJobs(jobs).map((job) => job.id)).toEqual([4, 2, 3, 1]);
  });

  it("sorts companies alphabetically in either direction", () => {
    expect(sortJobs(jobs, "company-asc", "asc").map((job) => job.company)).toEqual([
      "Acme",
      "Beta",
      "Delta",
      "Zeta",
    ]);
    expect(sortJobs(jobs, "company-asc", "desc").map((job) => job.company)).toEqual([
      "Zeta",
      "Delta",
      "Beta",
      "Acme",
    ]);
  });

  it("sorts application and interview dates in the requested direction", () => {
    expect(sortJobs(jobs, "application-date", "desc").map((job) => job.id)).toEqual([
      4,
      2,
      3,
      1,
    ]);
    expect(sortJobs(jobs, "interview-date", "asc").map((job) => job.id)).toEqual([
      3,
      4,
      2,
      1,
    ]);
  });

  it("orders statuses by workflow", () => {
    expect(sortJobs(jobs, "status", "asc").map((job) => job.status)).toEqual([
      "Applied",
      "Interview",
      "Selected",
      "Rejected",
    ]);
  });
});
