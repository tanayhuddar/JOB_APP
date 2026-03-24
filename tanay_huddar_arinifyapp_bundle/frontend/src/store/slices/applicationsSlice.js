import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../../api/client";

function getErrorMessage(err) {
  return err?.response?.data?.message || err?.message || "Request failed";
}

export const fetchApplications = createAsyncThunk(
  "applications/fetchApplications",
  async (_void, { rejectWithValue }) => {
    try {
      const res = await api.get("/api/applications");
      return res.data;
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  }
);

export const updateApplicationStatus = createAsyncThunk(
  "applications/updateStatus",
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const res = await api.put(`/api/applications/${id}/status`, { status });
      return res.data;
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  }
);

const applicationsSlice = createSlice({
  name: "applications",
  initialState: {
    items: [],
    status: "idle",
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchApplications.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchApplications.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload || [];
      })
      .addCase(fetchApplications.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Failed to load applications";
      })
      .addCase(updateApplicationStatus.fulfilled, (state, action) => {
        const updated = action.payload;
        state.items = state.items.map((a) => (String(a._id) === String(updated._id) ? updated : a));
      });
  },
});

export default applicationsSlice.reducer;

