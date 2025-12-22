// src/modules/authentification/presentation/components/AuthProvider.tsx
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { setCredentials, logOut } from "@/modules/authentification/presentation/slices/authSlice";
import { UserModel } from "@/modules/authentification/domain/models/UserModel";

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const dispatch = useDispatch();

  useEffect(() => {
    const access = localStorage.getItem("access");
    const userData = localStorage.getItem("user");

    if (access && userData) {
      try {
        const user: UserModel = JSON.parse(userData);
        dispatch(setCredentials({ access, user }));
      } catch (e) {
        console.error("Error al cargar sesión:", e);
        dispatch(logOut());
        localStorage.removeItem("access");
        localStorage.removeItem("user");
      }
    }
  }, [dispatch]);

  return <>{children}</>;
};