import { useEffect } from "react";
import { useSelector } from "react-redux";
import { registerNotificationDomain } from "./NotificationDomain";
import { RootState } from "@/main/store/store";

export function useNotificationListener() {
  const access = useSelector((state: RootState) => state.auth.access);

  useEffect(() => {
    if (!access) return;
    const cleanup = registerNotificationDomain(access);
    return cleanup;
  }, [access]);
}
