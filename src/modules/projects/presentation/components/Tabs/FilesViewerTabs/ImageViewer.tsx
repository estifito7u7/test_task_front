// components/Tabs/FilesViewerTabs/ImageViewer.tsx
import { Avatar, Box, IconButton, Tooltip } from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";
import { UserModel } from "@/modules/authentification/domain/models/UserModel";
import { useEffect } from "react";

interface Props {
  files: { fileUrl: string; filename?: string , user:UserModel}[];
}




const ImageViewer = ({ files }: Props) => {

useEffect(() => {
  console.log(files)
}, [])


  return (
    <Box sx={{ width: "100%" }}>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "repeat(1, 1fr)",
            sm: "repeat(2, 1fr)",
            md: "repeat(3, 1fr)",
            lg: "repeat(4, 1fr)",
          },
          gap: 2,
        }}
      >
        {files.map((file, index) => (

          <Tooltip title={file.filename} placement="top">
          <Box
            key={index}
            sx={{
              position: "relative",
              textAlign: "center",
              width: "100%",
              height:"400px"
            }}
          >
         
     

            <a
              href={file.fileUrl}
              download={file.filename}
              target="_blank"
              rel="noopener noreferrer"
            >

              
              <img
                src={file.fileUrl}
                alt={file.filename}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  borderRadius: 8,
                  display: "block",
                }}
              />
            </a>
            <IconButton
              href={file.fileUrl}
              download={file.filename}
              target="_blank"
              rel="noopener noreferrer"
              sx={{
                position: "absolute",
                top: 8,
                right: 8,
                backgroundColor: "background.default",
                zIndex: 1,
                 "&:hover": {
      backgroundColor: "primary.main",
      color: "#fff",
    },
              }}
            >
              <DownloadIcon />
            </IconButton>

            
       {file.user &&
         <Tooltip title={`${file.user.first_name} ${file.user.last_name}`} placement="top">
  <Avatar
                  src={file.user!.photo ? file.user!.photo :"c"}
                 
                  sx={{
                    position: "absolute",
                    top: 8,
                    right: 70,
                    width: 36,
                    height: 36,
                    zIndex: 1,
                  }}
                />
                </Tooltip>
       }
            
               
          
          </Box>
          </Tooltip>
        ))}
      </Box>
    </Box>
  );
};

export default ImageViewer;
