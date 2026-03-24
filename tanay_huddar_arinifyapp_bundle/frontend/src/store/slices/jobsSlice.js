import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../../api/client";

function getErrorMessage(err) {
  return err?.response?.data?.message || err?.message || "Request failed";
}

export const fetchJobs = createAsyncThunk("jobs/fetchJobs", async (_void, { rejectWithValue }) => {
  try {
    const res = await api.get("/api/jobs");
    return res.data;
  } catch (err) {
    return rejectWithValue(getErrorMessage(err));
  }
});

export const createJob = createAsyncThunk("jobs/createJob", async (payload, { rejectWithValue }) => {
  try {
    const res = await api.post("/api/jobs", payload);
    return res.data;
  } catch (err) {
    return rejectWithValue(getErrorMessage(err));
  }
});

export const updateJob = createAsyncThunk("jobs/updateJob", async ({ id, payload }, { rejectWithValue }) => {
  try {
    const res = await api.put(`/api/jobs/${id}`, payload);
    return res.data;
  } catch (err) {
    return rejectWithValue(getErrorMessage(err));
  }
});

export const deleteJob = createAsyncThunk("jobs/deleteJob", async (id, { rejectWithValue }) => {
  try {
    const res = await api.delete(`/api/jobs/${id}`);
    return res.data;
  } catch (err) {
    return rejectWithValue(getErrorMessage(err));
  }
});

export const applyToJob = createAsyncThunk(
  "jobs/applyToJob",
  async ({ id, resumeFile, coverLetter }, { rejectWithValue }) => {
    try {
      const form = new FormData();
      if (resumeFile) form.append("resume", resumeFile);
      if (coverLetter) form.append("coverLetter", coverLetter);

      const res = await api.post(`/api/jobs/${id}/apply`, form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return { application: res.data, jobId: id };
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  }
);

const jobsSlice = createSlice({
  name: "jobs",
  initialState: {
    items: [],
    status: "idle",
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchJobs.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchJobs.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload || [];
      })
      .addCase(fetchJobs.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Failed to load jobs";
      })
      .addCase(createJob.fulfilled, (state, action) => {
        // Keep list simple: just prepend newest job.
        state.items = [action.payload, ...state.items];
      })
      .addCase(updateJob.fulfilled, (state, action) => {
        const updated = action.payload;
        state.items = state.items.map((j) => (String(j._id) === String(updated._id) ? updated : j));
      })
      .addCase(deleteJob.fulfilled, (state, action) => {
        // Backend returns { job: deletedJob }
        const deletedJob = action.payload?.job;
        if (deletedJob?._id) {
          state.items = state.items.filter((j) => String(j._id) !== String(deletedJob._id));
        }
      });
  },
});

export default jobsSlice.reducer;

