import { Avatar, Box, IconButton, Tooltip, Typography } from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";
import { UserModel } from "@/modules/authentification/domain/models/UserModel";

interface FileProps {
  fileUrl: string;
  filename?: string;
  extension: string;
  user?:UserModel 
}

interface Props {
  files: FileProps[];
}

export const VideoViewer = ({ files }: Props) => {
  const cleanExtension = (ext: string) => ext.replace(/^\./, "").toLowerCase();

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
        {files.map((file, idx) => (
          <Tooltip key={idx} title={file.filename || `Video ${idx + 1}`} placement="top">
            <Box
              sx={{
                position: "relative",
                textAlign: "center",
                width: "100%",
                height: 400,
                borderRadius: 2,
                overflow: "hidden",
                backgroundColor: "background.paper",
              }}
            >
              <Typography
                variant="subtitle1"
                sx={{
                  position: "absolute",
                  top: 8,
                  left: 8,
                  zIndex: 1,
                  bgcolor: "rgba(0,0,0,0.5)",
                  color: "#fff",
                  px: 1,
                  borderRadius: 1,
                  maxWidth: "90%",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
                noWrap
              >
                {file.filename || `Video ${idx + 1}`}
              </Typography>

              <video
                controls
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  borderRadius: 8,
                }}
              >
                <source src={file.fileUrl} type={`video/${cleanExtension(file.extension)}`} />
                Tu navegador no soporta video.
              </video>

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
                  zIndex: 2,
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
