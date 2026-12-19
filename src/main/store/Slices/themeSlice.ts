import { LocalStorageTypes } from "@/main/store/constants/LocalStorage";
import {
  clearLocalStorage,
  getLocalStorage,
  setLocalStorage,
} from "@/core/utils/localStorage";
import { createSlice } from "@reduxjs/toolkit";

export const DefaultTheme: string = "light";

export const themeSlice = createSlice({
  name: LocalStorageTypes.Theme,
  initialState: getLocalStorage(LocalStorageTypes.Theme) ?? DefaultTheme,
  reducers: {
    saveTheme: (_state, action) => {
      setLocalStorage(LocalStorageTypes.Theme, action.payload);
      return action.payload;
    },
    resetTheme: () => {
      clearLocalStorage(LocalStorageTypes.Theme);
      return DefaultTheme;
    },
  },
});

export const { saveTheme, resetTheme } = themeSlice.actions;

export default themeSlice.reducer;
