
import React from "react";
import { Navigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "@/main/store/store";
import { logOut } from "@/modules/authentification/presentation/slices/authSlice";
import { jwtDecode } from "jwt-decode"; 

interface JwtPayload { exp: number; }

interface PrivateRouteProps {
  children: React.ReactNode;
}

export const PrivateRoute: React.FC<PrivateRouteProps> = ({ children }) => {
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.auth.user);
  const access = useSelector((state: RootState) => state.auth.access);

  if (!user || !access) {
    dispatch(logOut());
    localStorage.removeItem("access");
    localStorage.removeItem("user");
    return <Navigate to="/" replace />;
  }

  try {
    const decoded = jwtDecode<JwtPayload>(access); // Usar jwtDecode
    if (decoded.exp < Date.now() / 1000) {
      dispatch(logOut());
      localStorage.removeItem("access");
      localStorage.removeItem("user");
      return <Navigate to="/" replace />;
    }
  } catch {
    dispatch(logOut());
    localStorage.removeItem("access");
    localStorage.removeItem("user");
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};