const STATUS_ORDER = {
  Applied: 0,
  Interview: 1,
  Selected: 2,
  Rejected: 3,
};

const UNKNOWN_DATE_RANK = Number.MAX_SAFE_INTEGER;

const compareText = (left, right) =>
  String(left ?? "").localeCompare(String(right ?? ""), undefined, {
    sensitivity: "base",
  });

const toTimeRank = (value) => {
  if (!value) {
    return UNKNOWN_DATE_RANK;
  }

  const parsedDate = new Date(value);
  return Number.isNaN(parsedDate.getTime())
    ? UNKNOWN_DATE_RANK
    : parsedDate.getTime();
};

const compareDateValue = (left, right, fieldName) => {
  const leftRank = toTimeRank(left?.[fieldName]);
  const rightRank = toTimeRank(right?.[fieldName]);

  if (leftRank !== rightRank) {
    return leftRank - rightRank;
  }

  return compareText(left?.company, right?.company);
};

const compareNewestFirst = (left, right) =>
  compareDateValue(
    {
      ...left,
      newestDate: left.updatedAt || left.createdAt || left.applicationDate,
    },
    {
      ...right,
      newestDate: right.updatedAt || right.createdAt || right.applicationDate,
    },
    "newestDate"
  );

export const SORT_OPTIONS = [
  { value: "newest", label: "Recently updated" },
  { value: "application-date", label: "Application date" },
  { value: "interview-date", label: "Interview schedule" },
];

const applyDirection = (comparison, sortDirection) =>
  sortDirection === "asc" ? comparison : -comparison;

export const sortJobs = (
  jobs,
  sortOrder = "newest",
  sortDirection = "desc"
) => {
  const jobsCopy = [...jobs];

  jobsCopy.sort((left, right) => {
    switch (sortOrder) {
      case "application-date":
        return applyDirection(
          compareDateValue(left, right, "applicationDate"),
          sortDirection
        );
      case "interview-date":
        return applyDirection(
          compareDateValue(left, right, "interviewAt"),
          sortDirection
        );
      case "company-asc":
        return applyDirection(
          compareText(left.company, right.company),
          sortDirection
        );
      case "role-asc":
        return applyDirection(
          compareText(left.role, right.role),
          sortDirection
        );
      case "status": {
        const leftRank = STATUS_ORDER[left.status] ?? UNKNOWN_DATE_RANK;
        const rightRank = STATUS_ORDER[right.status] ?? UNKNOWN_DATE_RANK;

        if (leftRank !== rightRank) {
          return applyDirection(leftRank - rightRank, sortDirection);
        }

        return applyDirection(
          compareText(left.company, right.company),
          sortDirection
        );
      }
      case "newest":
      default:
        return applyDirection(
          compareNewestFirst(left, right),
          sortDirection
        );
    }
  });

  return jobsCopy;
};
