import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { WebSocketStatus } from "@/core/context/WebSocketContext";
export interface WebSocketState {
  status: WebSocketStatus;
}
const initialState: WebSocketState = { status: "idle" };
const websocketSlice = createSlice({
  name: "websocket",
  initialState,
  reducers: {
    setConnectionStatus: (state, action: PayloadAction<WebSocketStatus>) => {
      state.status = action.payload;
    },
  },
});
export const { setConnectionStatus } = websocketSlice.actions;
export default websocketSlice.reducer;
