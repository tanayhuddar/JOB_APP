import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import { api } from "../../api/client";
import { decodeJwt } from "../../utils/jwt";

function getErrorMessage(err) {
  return err?.response?.data?.message || err?.message || "Request failed";
}

const existingToken = localStorage.getItem("token");
const existingDecoded = existingToken ? decodeJwt(existingToken) : null;

const initialState = {
  token: existingToken,
  user: existingDecoded ? { id: existingDecoded.id, role: existingDecoded.role } : null,
  status: "idle",
  error: null,
};

export const signup = createAsyncThunk("auth/signup", async (payload, { rejectWithValue }) => {
  try {
    const res = await api.post("/api/auth/signup", payload);
    return res.data;
  } catch (err) {
    return rejectWithValue(getErrorMessage(err));
  }
});

export const login = createAsyncThunk("auth/login", async (payload, { rejectWithValue }) => {
  try {
    const res = await api.post("/api/auth/login", payload);
    return res.data;
  } catch (err) {
    return rejectWithValue(getErrorMessage(err));
  }
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout(state) {
      state.token = null;
      state.user = null;
      state.status = "idle";
      state.error = null;
      localStorage.removeItem("token");
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(signup.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(signup.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.token = action.payload.token;
        state.user = action.payload.user
          ? { id: action.payload.user.id, role: action.payload.user.role }
          : state.user;
        localStorage.setItem("token", action.payload.token);
      })
      .addCase(signup.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Signup failed";
      })
      .addCase(login.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.token = action.payload.token;
        state.user = action.payload.user
          ? { id: action.payload.user.id, role: action.payload.user.role }
          : state.user;
        localStorage.setItem("token", action.payload.token);
      })
      .addCase(login.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Login failed";
      });
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;

