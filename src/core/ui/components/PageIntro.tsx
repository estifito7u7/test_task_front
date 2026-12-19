import { Box, Typography } from "@mui/material";
import type { ReactNode } from "react";

type PageIntroProps = {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
};

/** Shared heading for the main pages inside the dashboard layout. */
export default function PageIntro({
  eyebrow,
  title,
  description,
  action,
  className,
}: PageIntroProps) {
  return (
    <Box
      className={className}
      sx={{
        width: "100%",
        minWidth: 0,
        boxSizing: "border-box",
        borderBottom: "1px solid",
        borderColor: "divider",
        pb: 3,
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 2,
          flexWrap: "wrap",
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography
            component="p"
            sx={{
              color: "primary.main",
              fontSize: "10px",
              fontWeight: 750,
              letterSpacing: ".16em",
              lineHeight: "15px",
              textTransform: "uppercase",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {eyebrow}
          </Typography>
          <Typography
            component="h1"
            sx={{
              fontSize: "24px",
              lineHeight: "31px",
              fontWeight: 700,
              letterSpacing: "-.04em",
              mt: "8px",
            }}
          >
            {title}
          </Typography>
          <Typography
            color="text.secondary"
            sx={{
              fontSize: "15px",
              lineHeight: "23px",
              mt: "6px",
              maxWidth: 760,
            }}
          >
            {description}
          </Typography>
        </Box>
        {action && (
          <Box sx={{ flexShrink: 0, alignSelf: "center" }}>{action}</Box>
        )}
      </Box>
    </Box>
  );
}
