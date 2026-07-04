import { createSlice } from "@reduxjs/toolkit";
import { fetchJobs, addNewJob, updateExistingJob, deleteExistingJob } from "./jobsThunk";


const initialState = {
  jobs: [],
  loading: false,
  error: null,
};

const jobsSlice = createSlice({
  name: "jobs",
  initialState,

  reducers: {},

  extraReducers: (builder) => {
    builder
      .addCase(fetchJobs.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(fetchJobs.fulfilled, (state, action) => {
        state.loading = false;
        state.jobs = action.payload;
      })

      .addCase(fetchJobs.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload || "Something went wrong";
      })

      .addCase(addNewJob.fulfilled, (state, action) => {
        state.jobs.push(action.payload)
      })
      .addCase(
  updateExistingJob.fulfilled,
  (state, action) => {
    const index = state.jobs.findIndex(
      (job) => job.id === action.payload.id
    );

    if (index !== -1) {
      state.jobs[index] = action.payload;
    }
  }
)

.addCase(
  deleteExistingJob.fulfilled,
  (state,action)=>{
    state.jobs= state.jobs.filter((job)=>job.id!==action.payload)
  }
)


  },
});

export default jobsSlice.reducer;