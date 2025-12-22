// src/modules/authentification/presentation/slices/authSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { UserModel } from '../../domain/models/UserModel';

interface AuthState {
  access: string | null;
  user: UserModel | null;
}

const initialState: AuthState = {
  access: null,
  user: null,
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
    },
    refreshAccessToken: (state, action: PayloadAction<string>) => {
      state.access = action.payload;
    },
    logOut: (state) => {
      state.access = null;
      state.user = null;
    },
  },
});

export const { setCredentials, refreshAccessToken, logOut } = authSlice.actions;
export default authSlice.reducer;