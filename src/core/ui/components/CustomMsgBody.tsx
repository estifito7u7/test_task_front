import "react-toastify/dist/ReactToastify.css";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";
import ReportProblemIcon from "@mui/icons-material/ReportProblem";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import { JSX } from "react";

interface Props {
  title?: string;
  message: string;
  type?: "error" | "success" | "warning" | "info" | undefined;
}

const getIconFromString = (iconName: string) => {
  const iconMap: Record<string, JSX.Element> = {
    success: <CheckCircleIcon sx={{ fontSize: "2rem" }} />,
    warning: <ErrorIcon sx={{ fontSize: "2rem" }} />,
    error: <ReportProblemIcon sx={{ fontSize: "2rem" }} />,
    info: <ErrorIcon sx={{ fontSize: "2rem" }} />,
  };
  return iconMap[iconName] || null;
};

export const CustomMsgBody = ({ type, title, message }: Props) => {
  return (
    <Box sx={{ display: "flex", gap: "1rem", alignItems: "center" }}>
      {getIconFromString(type!)}
      <Box>
        <Typography
          variant="h6"
          sx={{
            fontWeight: "600",
          }}
        >
          {title}
        </Typography>
        <Typography>{message}</Typography>
      </Box>
    </Box>
  );
};
