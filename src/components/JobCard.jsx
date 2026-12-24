import "./JobCard.css";
import { useState } from "react";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import {
  formatDisplayDate,
  formatDisplayDateTime,
} from "../utils/jobModel";

function JobCard({
  job,
  onDelete,
  onEdit,
  draggable = false,
  onDragStart,
  onDragEnd,
}) {
  const [open, setOpen] = useState(false);

  const getStatusColor = (status) => {
    switch (status) {
      case "Applied":
        return "info";
      case "Interview":
        return "warning";
      case "Selected":
        return "success";
      case "Rejected":
        return "error";
      default:
        return "default";
    }
  };

  return (
    <Card
      draggable={draggable}
      onDragStart={() => onDragStart?.(job)}
      onDragEnd={() => onDragEnd?.()}
      sx={{
        mb: 2,
        boxShadow: 3,
        borderRadius: 2,
        cursor: draggable ? "grab" : "default",
      }}
    >
      <CardContent>
        <Stack spacing={2}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            sx={{
              justifyContent: "space-between",
              alignItems: { xs: "flex-start", sm: "center" },
            }}
          >
            <Stack spacing={0.5}>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: "bold",
                  textTransform: "capitalize",
                  color: "green",
                  fontFamily: "monospace",
                }}
              >
                {job.company}
              </Typography>
              <Typography
                sx={{
                  fontWeight: "550",
                  fontFamily: "Roboto",
                  textTransform: "capitalize",
                  color: "blue",
                }}
                variant="body1"
              >
                Role: {job.role}
              </Typography>
            </Stack>

            <Chip label={job.status} color={getStatusColor(job.status)} />
          </Stack>

          <Stack spacing={0.5}>
            <Typography variant="body2" color="text.secondary">
              Applied: {formatDisplayDate(job.applicationDate)}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Last updated: {formatDisplayDateTime(job.updatedAt)}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Interview:{" "}
              {job.interviewAt
                ? formatDisplayDate(job.interviewAt)
                : "Not scheduled"}
            </Typography>
          </Stack>

          {job.notes ? (
            <Typography variant="body2" sx={{ whiteSpace: "pre-wrap" }}>
              {job.notes}
            </Typography>
          ) : (
            <Typography variant="body2" color="text.secondary">
              No notes added yet.
            </Typography>
          )}

          <Stack direction="row" spacing={2} sx={{ justifyContent: "center" }}>
            <Button
              sx={{ fontSize: "12px", fontWeight: "bold" }}
              variant="outlined"
              color="secondary"
              onClick={() => onEdit(job)}
            >
              Edit
            </Button>
            <Button
              variant="outlined"
              color="error"
              onClick={() => setOpen(true)}
            >
              Delete
            </Button>
          </Stack>

          <Dialog open={open} onClose={() => setOpen(false)}>
            <DialogTitle>Delete Job</DialogTitle>
            <DialogContent>
              Are you sure you want to delete {job.company}?
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setOpen(false)}>Cancel</Button>
              <Button
                color="error"
                onClick={async () => {
                  try {
                    await onDelete(job.id);
                    setOpen(false);
                  } catch (error) {
                    console.error(error);
                  }
                }}
              >
                Delete
              </Button>
            </DialogActions>
          </Dialog>
        </Stack>
      </CardContent>
    </Card>
  );
}

export default JobCard;
