import { createAsyncThunk } from "@reduxjs/toolkit";
import { getJobs, addJob, updateJob, deleteJob } from "../../services/jobApi";

export const fetchJobs = createAsyncThunk(
  "jobs/fetchJobs",
  async (_, { rejectWithValue }) => {
    try {
      const response = await getJobs();
      return response.data;
    } catch {
      return rejectWithValue(
        "Failed to fetch jobs."
      );
    }
  }
);

export const addNewJob = createAsyncThunk(
  "jobs/addNewJob",
  async (newJob, { rejectWithValue }) => {
    try {
      const response = await addJob(newJob);

      return response.data;
    } catch {
      return rejectWithValue(
        "Failed to add job."
      );
    }
  }
);

export const updateExistingJob= createAsyncThunk(
"jobs/updateExistingJob",
async ({id, updatedJob}, {rejectWithValue})=>{
try{
  const response= await updateJob(id,updatedJob);
  return response.data

}catch{
  return rejectWithValue("Failed to update job.")
}})


export const deleteExistingJob= createAsyncThunk(
  "jobs/deleteExistingJob",
  async (id, {rejectWithValue})=>{
try{
 await deleteJob(id)
return id;
}catch{
return rejectWithValue("Failed to delete job.")
}

  }
)