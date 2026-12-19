// src/modules/authentification/presentation/slices/authSlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { UserModel } from "../../domain/models/UserModel";

interface AuthState {
  sessionVersion: number;
  access: string | null;
  user: UserModel | null;
  isAuthChecked: boolean;
}

const initialState: AuthState = {
  sessionVersion: 0,
  access: null,
  user: null,
  isAuthChecked: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ access: string; user: UserModel }>,
    ) => {
      state.sessionVersion += 1;
      state.access = action.payload.access;
      state.user = action.payload.user;
      state.isAuthChecked = true;
    },
    refreshAccessToken: (state, action: PayloadAction<string>) => {
      state.access = action.payload;
    },
    setAuthChecked: (state, action: PayloadAction<boolean>) => {
      state.isAuthChecked = action.payload;
    },
    setUser: (state, action: PayloadAction<UserModel>) => {
      state.user = action.payload;
    },
    logOut: (state) => {
      state.sessionVersion += 1;
      state.access = null;
      state.user = null;
      state.isAuthChecked = true;
    },
  },
});

export const {
  setCredentials,
  refreshAccessToken,
  setAuthChecked,
  setUser,
  logOut,
} = authSlice.actions;
export default authSlice.reducer;
