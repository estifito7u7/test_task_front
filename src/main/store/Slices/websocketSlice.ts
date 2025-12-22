// src/store/slices/websocketSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface WebSocketState {
  ws: WebSocket | null;
}

const initialState: WebSocketState = {
  ws: null,
};

export const websocketSlice = createSlice({
  name: 'websocket',
  initialState,
  reducers: {
    setWebSocket: (state, action: PayloadAction<WebSocket>) => {
      state.ws = action.payload;
    },
    closeWebSocket: (state) => {
      state.ws?.close();
      state.ws = null;
    },
  },
});

export const { setWebSocket, closeWebSocket } = websocketSlice.actions;
export default websocketSlice.reducer;