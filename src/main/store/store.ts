import { configureStore } from "@reduxjs/toolkit";
import themeSlice from "./Slices/themeSlice";
import { languageSlice } from "./Slices/language";
import authReducer from "../../modules/authentification/presentation/slices/authSlice";
import { ProjectModel } from "@/modules/projects/domain/models/ProjectModel";
import { ProjectSlice } from "@/modules/projects/presentation/slices/projectSlice";
import { AuthState } from "@/modules/authentification/domain/models/AuthModel";
import websocketReducer, { WebSocketState } from "./Slices/websocketSlice";
export interface AppStore {
  theme: string;
  language: string;
  auth: AuthState;
  project: ProjectModel;
  websocket: WebSocketState;
}

// Configuración del store sin persistencia
export const store = configureStore<AppStore>({
  reducer: {
    theme: themeSlice,
    language: languageSlice.reducer,
    auth: authReducer, // sin persistencia
    project: ProjectSlice.reducer,
    websocket: websocketReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
