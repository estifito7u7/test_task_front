import { useEffect } from "react";
import { useDispatch } from "react-redux";
import {
  logOut,
  refreshAccessToken,
  setAuthChecked,
  setCredentials,
} from "@/modules/authentification/presentation/slices/authSlice";
import authentificationService from "@/modules/authentification/application/services/AuthentificationService";
import { store } from "@/main/store/store";

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const dispatch = useDispatch();

  useEffect(() => {
    let active = true;
    dispatch(setAuthChecked(false));

    const initAuth = async () => {
      try {
        let access = store.getState().auth.access;

        if (!access) {
          const refreshRes = await authentificationService.postTokenRefresh();
          access = refreshRes.data?.access ?? null;

          if (!access) {
            throw new Error("Refresh did not return an access token");
          }

          dispatch(refreshAccessToken(access));
        }

        const me = await authentificationService.getUser();
        if (active) {
          dispatch(setCredentials({ access, user: me }));
        }
      } catch {
        try {
          const refreshRes = await authentificationService.postTokenRefresh();
          const newAccess = refreshRes.data?.access ?? null;

          if (!newAccess) {
            throw new Error("Refresh failed");
          }

          dispatch(refreshAccessToken(newAccess));
          const me = await authentificationService.getUser();
          if (active) {
            dispatch(setCredentials({ access: newAccess, user: me }));
          }
        } catch {
          if (active) {
            dispatch(logOut());
          }
        }
      } finally {
        if (active) {
          dispatch(setAuthChecked(true));
        }
      }
    };

    initAuth();

    return () => {
      active = false;
    };
  }, [dispatch]);

  return <>{children}</>;
};
