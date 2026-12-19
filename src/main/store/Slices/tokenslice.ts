import { LocalStorageTypes } from "@/main/store/constants/LocalStorage";
import { createSlice } from "@reduxjs/toolkit";

export const DefaultToken: string = "";

export const tokenslice = createSlice({
  name: LocalStorageTypes.Token,
  initialState: DefaultToken,
  reducers: {
    saveToken: (_state, action) => {
      return action.payload;
    },
  },
});

export const { saveToken } = tokenslice.actions;

export default tokenslice.reducer;
