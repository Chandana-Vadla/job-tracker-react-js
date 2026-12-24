import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Container,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import JobCard from "../components/JobCard";
import { usePersistentState } from "../hooks/usePersistentState";
import {
  addNewJob,
  deleteExistingJob,
  fetchJobs,
  updateExistingJob,
} from "../features/jobs/jobsThunk";
import {
  buildNewJobPayload,
  buildUpdatedJobPayload,
  createEmptyJob,
  JOB_STATUSES,
  normalizeJob,
} from "../utils/jobModel";
import { calculateJobAnalytics } from "../utils/jobAnalytics";
import { SORT_OPTIONS, sortJobs } from "../utils/jobSorting";

function Dashboard() {
  const dispatch = useDispatch();
  const { jobs, loading, error } = useSelector((state) => state.jobs);

  const [job, setJob] = useState(createEmptyJob);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = usePersistentState("jobTracker.search", "");
  const [statusFilter, setStatusFilter] = usePersistentState(
    "jobTracker.statusFilter",
    "All"
  );
  const [sortBy, setSortBy] = usePersistentState("jobTracker.sortBy", "newest");
  const [sortDirection, setSortDirection] = usePersistentState(
    "jobTracker.sortDirection",
    "desc"
  );
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  useEffect(() => {
    dispatch(fetchJobs());
  }, [dispatch]);

  const showSnackbar = (message, severity = "success") => {
    setSnackbar({ open: true, message, severity });
  };

  const resetForm = () => {
    setJob(createEmptyJob());
    setEditId(null);
  };

  const handleAddJob = async () => {
    if (!job.company.trim() || !job.role.trim() || !job.status) {
      showSnackbar("Please fill all fields", "warning");
      return;
    }

    try {
      if (editId !== null) {
        const existingJob = jobs.find((currentJob) => currentJob.id === editId);

        if (!existingJob) {
          showSnackbar("The job could not be found. Refresh and try again.", "error");
          resetForm();
          return;
        }

        await dispatch(
          updateExistingJob({
            id: editId,
            updatedJob: buildUpdatedJobPayload(existingJob, job),
          })
        ).unwrap();
        showSnackbar("Job updated successfully!");
      } else {
        await dispatch(addNewJob(buildNewJobPayload(job))).unwrap();
        showSnackbar("Job added successfully!");
      }
      resetForm();
    } catch {
      showSnackbar(
        editId !== null ? "Failed to update job" : "Failed to add job",
        "error"
      );
    }
  };

  const handleEdit = (selectedJob) => {
    setJob(normalizeJob(selectedJob));
    setEditId(selectedJob.id);
  };

  const handleDelete = async (id) => {
    try {
      await dispatch(deleteExistingJob(id)).unwrap();
      showSnackbar("Job deleted successfully!");
    } catch {
      showSnackbar("Failed to delete job", "error");
    }
  };

  const handleSortChange = (nextSortBy) => {
    setSortBy(nextSortBy);
    setSortDirection(
      ["interview-date", "company-asc", "role-asc", "status"].includes(
        nextSortBy
      )
        ? "asc"
        : "desc"
    );
  };

  const filteredJobs = jobs.filter((currentJob) => {
    const matchesSearch =
      `${currentJob.company || ""} ${currentJob.role || ""} ${currentJob.notes || ""}`
        .toLowerCase()
        .includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "All" || currentJob.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const visibleJobs = sortJobs(filteredJobs, sortBy, sortDirection);
  const analytics = calculateJobAnalytics(jobs);
  const statusSummaryCards = [
    { key: "totalJobs", label: "Total jobs", value: analytics.totalJobs },
    ...JOB_STATUSES.map((status) => ({
      key: status,
      label: status,
      value: analytics.statusCounts[status],
    })),
  ];
  const analyticsCards = [
    {
      key: "activePipeline",
      label: "Active pipeline",
      value: analytics.activePipeline,
      description: "Applied + Interview",
    },
    {
      key: "upcomingInterviews",
      label: "Upcoming interviews",
      value: analytics.upcomingInterviews,
      description: "Next 7 days",
    },
    {
      key: "responseRate",
      label: "Response rate",
      value: analytics.responseRate,
      suffix: "%",
      description: "Moved beyond Applied",
    },
    {
      key: "offerRate",
      label: "Offer rate",
      value: analytics.offerRate,
      suffix: "%",
      description: "Selected jobs",
    },
  ];

  if (loading) {
    return (
      <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Container maxWidth="sm" sx={{ py: 4, textAlign: "center" }}>
        <Typography variant="h6" gutterBottom>
          {error}
        </Typography>
        <Button variant="contained" onClick={() => dispatch(fetchJobs())}>
          Retry
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4, backgroundColor: "#f5f5f5", minHeight: "100vh" }}>
      <Box className="app">
        <Typography variant="h3" align="center" sx={{ color: "#1976d2", fontWeight: "bold" }}>
          Job Tracker
        </Typography>
        <Typography
          variant="subtitle1"
          color="text.secondary"
          align="center"
          sx={{ mb: 4 }}
        >
          Track your job applications, interviews, and next steps in one place.
        </Typography>

        <Typography variant="h6" sx={{ mb: 1.5, fontWeight: 600 }}>
          Status summary
        </Typography>
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={2}
          sx={{ mb: 3, flexWrap: "wrap", rowGap: 2 }}
        >
          {statusSummaryCards.map((metric, index) => (
            <Card
              key={metric.key}
              sx={{
                flex: "1 1 145px",
                minWidth: 145,
                backgroundColor: index === 0 ? "#dff1f8" : "#f3e3f0",
              }}
            >
              <CardContent>
                <Typography variant="overline" color="text.secondary">
                  {metric.label}
                </Typography>
                <Typography variant="h4">
                  {metric.value}
                  {metric.suffix || ""}
                </Typography>
              </CardContent>
            </Card>
          ))}
        </Stack>

        <Typography variant="h6" sx={{ mb: 1.5, fontWeight: 600 }}>
          Analytics
        </Typography>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          sx={{ mb: 3, flexWrap: "wrap", rowGap: 2 }}
        >
          {analyticsCards.map((metric) => (
            <Card
              key={metric.key}
              sx={{
                flex: "1 1 190px",
                minWidth: 190,
                backgroundColor: "#e8f5e9",
              }}
            >
              <CardContent>
                <Typography variant="overline" color="text.secondary">
                  {metric.label}
                </Typography>
                <Typography variant="h4">
                  {metric.value}
                  {metric.suffix || ""}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {metric.description}
                </Typography>
              </CardContent>
            </Card>
          ))}
        </Stack>

        <Typography variant="h6" sx={{ mb: 1.5, fontWeight: 600 }}>
          Add application
        </Typography>
        <Stack sx={{ mb: 4 }} spacing={2} className="form-section">
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" },
              gap: 2,
            }}
          >
            <TextField
              fullWidth
              label="Company"
              value={job.company}
              onChange={(event) =>
                setJob((value) => ({ ...value, company: event.target.value }))
              }
            />
            <TextField
              fullWidth
              label="Role"
              value={job.role}
              onChange={(event) =>
                setJob((value) => ({ ...value, role: event.target.value }))
              }
            />
          </Box>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, minmax(0, 1fr))",
                md: "repeat(3, minmax(0, 1fr))",
              },
              gap: 2,
            }}
          >
            <FormControl fullWidth>
              <InputLabel id="job-status-label">Status</InputLabel>
              <Select
                labelId="job-status-label"
                label="Status"
                value={job.status}
                onChange={(event) =>
                  setJob((value) => ({ ...value, status: event.target.value }))
                }
              >
                {JOB_STATUSES.map((status) => (
                  <MenuItem key={status} value={status}>
                    {status}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              fullWidth
              label="Application date"
              type="date"
              value={job.applicationDate}
              slotProps={{
                inputLabel: { shrink: true },
                htmlInput: { lang: "en-GB" },
              }}
              onChange={(event) =>
                setJob((value) => ({
                  ...value,
                  applicationDate: event.target.value,
                }))
              }
            />
            <TextField
              fullWidth
              label="Interview date"
              type="date"
              value={job.interviewAt.slice(0, 10)}
              slotProps={{
                inputLabel: { shrink: true },
                htmlInput: { lang: "en-GB" },
              }}
              onChange={(event) =>
                setJob((value) => ({ ...value, interviewAt: event.target.value }))
              }
            />
          </Box>
          <TextField
            fullWidth
            label="Job notes"
            multiline
            rows={3}
            value={job.notes}
            onChange={(event) =>
              setJob((value) => ({ ...value, notes: event.target.value }))
            }
          />
          <Button
            disabled={!job.company.trim() || !job.role.trim() || !job.status}
            variant="contained"
            color="primary"
            sx={{ alignSelf: "flex-start" }}
            onClick={handleAddJob}
          >
            {editId !== null ? "Update Job" : "Add Job"}
          </Button>
          {editId !== null && (
            <Button fullWidth variant="outlined" onClick={resetForm}>
              Cancel edit
            </Button>
          )}
        </Stack>

        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={2}
          sx={{ mb: 3 }}
        >
          <TextField
            size="small"
            sx={{ flex: 1 }}
            placeholder="Search company, role, or notes"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <Select
            size="small"
            sx={{ minWidth: 150 }}
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <MenuItem value="All">All statuses</MenuItem>
            {JOB_STATUSES.map((status) => (
              <MenuItem key={status} value={status}>
                {status}
              </MenuItem>
            ))}
          </Select>
          <Select
            size="small"
            sx={{ minWidth: 170 }}
            value={sortBy}
            onChange={(event) => handleSortChange(event.target.value)}
          >
            {SORT_OPTIONS.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
            <MenuItem value="company-asc">Company</MenuItem>
            <MenuItem value="role-asc">Role</MenuItem>
            <MenuItem value="status">Status</MenuItem>
          </Select>
          <Button
            variant="outlined"
            onClick={() =>
              setSortDirection((direction) => (direction === "asc" ? "desc" : "asc"))
            }
          >
            {sortDirection === "asc" ? "Ascending" : "Descending"}
          </Button>
        </Stack>

        <Box sx={{ mt: 3 }}>
          {visibleJobs.length === 0 ? (
            <Box sx={{ textAlign: "center", py: 4 }}>
              <Typography variant="h6" color="text.secondary">
                No jobs found
              </Typography>
            </Box>
          ) : (
            visibleJobs.map((currentJob) => (
              <JobCard
                key={currentJob.id}
                job={currentJob}
                onDelete={handleDelete}
                onEdit={handleEdit}
              />
            ))
          )}
        </Box>

        <Snackbar
          open={snackbar.open}
          autoHideDuration={3000}
          onClose={() => setSnackbar((value) => ({ ...value, open: false }))}
        >
          <Alert
            severity={snackbar.severity}
            onClose={() => setSnackbar((value) => ({ ...value, open: false }))}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Box>
    </Container>
  );
}

export default Dashboard;