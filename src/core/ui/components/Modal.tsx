import React from "react";
import { Modal, Box} from "@mui/material";

interface DynamicModalProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode; 
  widthModal:string
}

const CustomModal: React.FC<DynamicModalProps> = ({ open, onClose, children , widthModal }) => {
  return (
    <Modal open={open} onClose={onClose} aria-labelledby="modal-title" aria-describedby="modal-description">
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: widthModal,
          bgcolor: "background.paper",
          boxShadow: 24,
          p: 4,
          borderRadius: 2,
        }}
      >
     <>{children}</>
      </Box>
    </Modal>
  );
};

export default CustomModal;
