import authentificationService from "@/modules/authentification/application/services/AuthentificationService";
import {
  logOut,
  refreshAccessToken,
} from "@/modules/authentification/presentation/slices/authSlice";
import { store } from "@/main/store/store";

// Legacy helper kept for compatibility.
// Uses HttpOnly refresh cookie and never writes tokens to localStorage.
export const startTokenRefresh = () => {
  const interval = setInterval(async () => {
    try {
      const response = await authentificationService.postTokenRefresh();
      const newAccess = response.data?.access;

      if (!newAccess) {
        throw new Error("Refresh did not return access token");
      }

      store.dispatch(refreshAccessToken(newAccess));
    } catch {
      store.dispatch(logOut());
      clearInterval(interval);
    }
  }, 1000 * 60 * 4);

  return () => clearInterval(interval);
};
