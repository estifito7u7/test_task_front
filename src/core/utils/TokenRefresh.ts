import { logOut, refreshAccessToken } from "@/modules/authentification/presentation/slices/authSlice";
import { store } from "@/main/store/store";
import axios from "axios";


export const startTokenRefresh = () => {
  const interval = setInterval(async () => {
    const { auth } = store.getState();
    if (auth.refresh) {
      try {
       
        const res =  await axios.post(`http://127.0.0.1:8000/auth/jwt/refresh/`, {refresh:auth.refresh});
        const newAccess = res.data.access;
        store.dispatch(refreshAccessToken(newAccess));
        localStorage.setItem("access", newAccess);
      } catch (err) {
        console.error("Error al refrescar el token:", err);
        store.dispatch(logOut());
        clearInterval(interval);
      }
    }
  }, 1000 * 60 * 4); // cada 4 minutos
};
