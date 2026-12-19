// src/modules/authentification/presentation/slices/authSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { UserModel } from '../../domain/models/UserModel';

interface AuthState {
  access: string | null;
  user: UserModel | null;
  isAuthChecked: boolean;
}

const initialState: AuthState = {
  access: null,
  user: null,
  isAuthChecked: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ access: string; user: UserModel }>
    ) => {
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
      state.access = null;
      state.user = null;
      state.isAuthChecked = true;
    },
  },
});

export const { setCredentials, refreshAccessToken, setAuthChecked, setUser, logOut } = authSlice.actions;
export default authSlice.reducer;
