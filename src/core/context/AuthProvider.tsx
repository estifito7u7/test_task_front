import { useEffect } from "react";
import {
  setAuthChecked,
  setUser,
} from "@/modules/authentification/presentation/slices/authSlice";
import authentificationService from "@/modules/authentification/composition/authentificationService";
import { store } from "@/main/store/store";
import Http from "@/core/api/Http";
import { isTokenExpired } from "@/core/auth/TokenUtils";
import { startTokenRefresh } from "@/core/utils/TokenRefresh";

// Share startup work across React StrictMode's effect remounts.
let initialization: Promise<void> | null = null;
let retryVersion: number | null = null;
const initializeAuth = () => {
  if (initialization) return initialization;
  const version = store.getState().auth.sessionVersion;
  const pending = (async () => {
    retryVersion = null;
    try {
      const access = store.getState().auth.access;
      if (!access || isTokenExpired(access)) await Http.refreshAccess();
      if (store.getState().auth.sessionVersion !== version) return;
      const user = await authentificationService.getUser();
      const savedGooglePhoto = user.email
        ? localStorage.getItem(
            `google-profile-photo:${user.email.toLowerCase()}`,
          )
        : null;
      const backendPhoto = [
        user.photo,
        user.picture,
        user.avatar,
        user.avatar_url,
        user.image,
      ].find(
        (value): value is string =>
          typeof value === "string" &&
          !!value.trim() &&
          !["null", "undefined"].includes(value.trim().toLowerCase()),
      );
      const resolvedUser = {
        ...user,
        photo: backendPhoto || savedGooglePhoto || "",
      };
      if (store.getState().auth.sessionVersion === version)
        store.dispatch(setUser(resolvedUser));
    } catch {
      // Refresh handles rejected credentials; temporary failures retain session data.
      if (store.getState().auth.sessionVersion === version)
        retryVersion = version;
    } finally {
      store.dispatch(setAuthChecked(true));
    }
  })();
  initialization = pending;
  pending.then(() => {
    if (initialization === pending) initialization = null;
  });
  return pending;
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  useEffect(() => {
    void initializeAuth();
    const recover = () => {
      if (retryVersion === store.getState().auth.sessionVersion)
        void initializeAuth();
    };
    window.addEventListener("online", recover);
    window.addEventListener("focus", recover);
    return () => {
      window.removeEventListener("online", recover);
      window.removeEventListener("focus", recover);
    };
  }, []);
  useEffect(() => startTokenRefresh(), []);
  return <>{children}</>;
};
