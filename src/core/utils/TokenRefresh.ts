import Http from "@/core/api/Http";
import { store } from "@/main/store/store";
import { isTokenExpired } from "@/core/auth/TokenUtils";

// Compatibility helper: renew only active sessions approaching expiration.
export const startTokenRefresh = () => {
  const renew = () => {
    const { access, user } = store.getState().auth;
    if (user && (!access || isTokenExpired(access, 60)))
      void Http.refreshAccess().catch(() => undefined);
  };
  const interval = setInterval(renew, 30000);
  window.addEventListener("focus", renew);
  window.addEventListener("online", renew);
  return () => {
    clearInterval(interval);
    window.removeEventListener("focus", renew);
    window.removeEventListener("online", renew);
  };
};
