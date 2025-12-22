import { LocalStorageTypes } from "@/main/store/constants/LocalStorage";
import { getLocalStorage, setLocalStorage } from "@/core/utils/localStorage";
import { createSlice } from "@reduxjs/toolkit";

export const DefaultToken: string = "";

export const tokenslice = createSlice({
	name: LocalStorageTypes.Token,
	initialState: getLocalStorage(LocalStorageTypes.Token) ?? DefaultToken,
	reducers: {
		saveToken: (_state, action) => {
			setLocalStorage(LocalStorageTypes.Token, action.payload);
			return action.payload;
		},
		
	},
});

export const { saveToken } = tokenslice.actions;

export default tokenslice.reducer;
