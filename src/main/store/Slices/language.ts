import { LocalStorageTypes } from "@/main/store/constants/LocalStorage";
import {
  clearLocalStorage,
  getLocalStorage,
  setLocalStorage,
} from "@/core/utils/localStorage";
import { createSlice } from "@reduxjs/toolkit";

export const DefaultLanguage: string = "es";

export const languageSlice = createSlice({
  name: LocalStorageTypes.Language,
  initialState: getLocalStorage(LocalStorageTypes.Language) ?? DefaultLanguage,
  reducers: {
    saveLanguage: (_state, action) => {
      setLocalStorage(LocalStorageTypes.Language, action.payload);
      return action.payload;
    },
    resetLanguage: () => {
      clearLocalStorage(LocalStorageTypes.Language);
      return DefaultLanguage;
    },
  },
});

export const { saveLanguage, resetLanguage } = languageSlice.actions;

export default languageSlice.reducer;
