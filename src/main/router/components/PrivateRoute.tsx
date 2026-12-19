import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { RootState } from "@/main/store/store";
import AppLoading from "@/core/ui/components/AppLoading";

interface PrivateRouteProps {
  children: React.ReactNode;
}

export const PrivateRoute = ({ children }: PrivateRouteProps) => {
  const { user, isAuthChecked } = useSelector((state: RootState) => state.auth);

  if (!isAuthChecked) {
    return <AppLoading />;
  }

  // Si no hay usuario → no está autenticado
  if (!user) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};
