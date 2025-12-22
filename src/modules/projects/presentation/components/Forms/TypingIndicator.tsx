// TypingIndicator.tsx
import React from "react";
import { Box, Typography } from "@mui/material";


interface Props {
  users: string[];
}

const TypingIndicator: React.FC<Props> = ({ users }) => {
  return (
    <Box sx={{ mt: 1 }}>
      <Typography variant="caption" color="text.secondary">
        {users.length === 1 
          ? "Escribiendo..." 
          : `${users.length} personas escribiendo...`
        }
      </Typography>
    </Box>
  );
};

export default TypingIndicator;