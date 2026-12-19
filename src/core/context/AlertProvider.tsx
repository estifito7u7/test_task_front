import { ReactNode, useState } from "react";
import { AlertContext, AlertProps } from "./AlertContex";
interface Props {
  children: ReactNode;
}

export const AlertProvider = ({ children }: Props) => {
  const [alertProps, setAlertProps] = useState<AlertProps | null>(null);

  const showAlert = (props: AlertProps) => setAlertProps(props);
  const hideAlert = () => setAlertProps(null);

  return (
    <AlertContext.Provider value={{ showAlert, hideAlert, alertProps }}>
      {children}
    </AlertContext.Provider>
  );
};
