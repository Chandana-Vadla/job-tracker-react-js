export const JOB_STATUSES = ["Applied", "Interview", "Selected", "Rejected"];

const pad = (value) => String(value).padStart(2, "0");

const toLocalDateParts = (date) => ({
  year: date.getFullYear(),
  month: pad(date.getMonth() + 1),
  day: pad(date.getDate()),
  hours: pad(date.getHours()),
  minutes: pad(date.getMinutes()),
});

export const getTodayDate = () => {
  const today = new Date();
  const { year, month, day } = toLocalDateParts(today);

  return `${year}-${month}-${day}`;
};

const toDateOrNull = (value) => {
  if (!value) {
    return null;
  }

  const parsedDate = new Date(value);
  return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
};

export const toDateInputValue = (value) => {
  if (!value) {
    return getTodayDate();
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }

  const parsedDate = toDateOrNull(value);

  if (!parsedDate) {
    return getTodayDate();
  }

  const { year, month, day } = toLocalDateParts(parsedDate);
  return `${year}-${month}-${day}`;
};

export const toOptionalDateInputValue = (value) => {
  if (!value) {
    return "";
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }

  const parsedDate = toDateOrNull(value);

  if (!parsedDate) {
    return "";
  }

  const { year, month, day } = toLocalDateParts(parsedDate);
  return `${year}-${month}-${day}`;
};

export const toDateTimeInputValue = (value) => {
  if (!value) {
    return "";
  }

  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(value)) {
    return value.slice(0, 16);
  }

  const parsedDate = toDateOrNull(value);

  if (!parsedDate) {
    return "";
  }

  const { year, month, day, hours, minutes } = toLocalDateParts(parsedDate);
  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

export const formatDisplayDate = (value) => {
  const parsedDate = toDateOrNull(value);

  if (!parsedDate) {
    return "Not set";
  }

  return new Intl.DateTimeFormat("en-GB", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsedDate);
};

export const formatDisplayDateTime = (value) => {
  const parsedDate = toDateOrNull(value);

  if (!parsedDate) {
    return "Not scheduled";
  }

  return new Intl.DateTimeFormat("en-GB", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(parsedDate);
};

export const createEmptyJob = () => ({
  company: "",
  role: "",
  status: "Applied",
  notes: "",
  applicationDate: getTodayDate(),
  interviewAt: "",
});

export const normalizeJob = (job) => ({
  ...job,
  company: job.company ?? "",
  role: job.role ?? "",
  status: job.status ?? "Applied",
  notes: job.notes ?? "",
  applicationDate: toDateInputValue(job.applicationDate ?? job.createdAt),
  interviewAt: toOptionalDateInputValue(job.interviewAt),
  createdAt: job.createdAt ?? job.applicationDate ?? "",
  updatedAt:
    job.updatedAt ?? job.createdAt ?? job.applicationDate ?? "",
});

export const buildNewJobPayload = (job) => {
  const now = new Date().toISOString();

  return {
    id: crypto.randomUUID(),
    company: job.company.trim(),
    role: job.role.trim(),
    status: job.status,
    notes: job.notes.trim(),
    applicationDate: job.applicationDate,
    interviewAt: job.interviewAt,
    createdAt: now,
    updatedAt: now,
  };
};

export const buildUpdatedJobPayload = (existingJob, job) => {
  const now = new Date().toISOString();

  return {
    ...existingJob,
    company: job.company.trim(),
    role: job.role.trim(),
    status: job.status,
    notes: job.notes.trim(),
    applicationDate: job.applicationDate,
    interviewAt: job.interviewAt,
    updatedAt: now,
    createdAt: existingJob.createdAt || now,
  };
};
