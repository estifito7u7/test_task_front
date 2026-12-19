import { useContext } from "react";
import { AlertContext } from "./AlertContex";

export const useAlert = () => {
  const context = useContext(AlertContext);
  if (context === undefined) {
    throw new Error("Context must be used within a AlertProvider");
  }
  return context;
};
