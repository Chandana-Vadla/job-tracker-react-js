import { JOB_STATUSES } from "./jobModel";

const safeDate = (value) => {
  if (!value) {
    return null;
  }

  const parsedDate = new Date(value);
  return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
};

export const calculateJobAnalytics = (jobs) => {
  const totalJobs = jobs.length;
  const statusCounts = JOB_STATUSES.reduce((counts, status) => {
    counts[status] = 0;
    return counts;
  }, {});

  let responses = 0;
  let offers = 0;
  let activePipeline = 0;
  let upcomingInterviews = 0;

  const now = new Date();
  const sevenDaysFromNow = new Date(now);
  sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);

  jobs.forEach((job) => {
    statusCounts[job.status] = (statusCounts[job.status] || 0) + 1;

    if (job.status !== "Applied") {
      responses += 1;
    }

    if (job.status === "Selected") {
      offers += 1;
    }

    if (job.status === "Applied" || job.status === "Interview") {
      activePipeline += 1;
    }

    const interviewDate = safeDate(job.interviewAt);

    if (
      interviewDate &&
      interviewDate >= now &&
      interviewDate <= sevenDaysFromNow
    ) {
      upcomingInterviews += 1;
    }
  });

  const responseRate =
    totalJobs === 0 ? 0 : Math.round((responses / totalJobs) * 100);
  const offerRate =
    totalJobs === 0 ? 0 : Math.round((offers / totalJobs) * 100);

  return {
    statusCounts,
    totalJobs,
    activePipeline,
    upcomingInterviews,
    responseRate,
    offerRate,
  };
};
