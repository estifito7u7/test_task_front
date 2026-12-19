import { createContext, ReactElement } from "react";
export interface AlertProps {
  titleModal?: string | ReactElement;
  bodyContent?: string | ReactElement;
  agreeDelete: () => void;
}

export interface AlertContextProps {
  showAlert: (props: AlertProps) => void;
  hideAlert: () => void;
  alertProps: AlertProps | null;
}

export const AlertContext = createContext<AlertContextProps | undefined>(
  undefined,
);
