import { Navigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { RootState } from "@/main/store/store";
import AppLoading from "@/core/ui/components/AppLoading";

interface PrivateRouteProps {
  children: React.ReactNode;
}

export const PrivateRoute = ({ children }: PrivateRouteProps) => {
  const { user, access, isAuthChecked, sessionVersion } = useSelector(
    (state: RootState) => state.auth,
  );
  const location = useLocation();

  if (!isAuthChecked) {
    return <AppLoading />;
  }

  // Si no hay usuario → no está autenticado
  if (!user || !access) {
    return (
      <Navigate
        to="/"
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  }

  return (
    <div key={sessionVersion} style={{ display: "contents" }}>
      {children}
    </div>
  );
};
