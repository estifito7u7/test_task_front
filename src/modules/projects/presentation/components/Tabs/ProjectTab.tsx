import { ProjectModel } from "@/modules/projects/domain/models/ProjectModel";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import { Card, CardContent, Chip, Divider } from "@mui/material";
interface Props {
    project: ProjectModel; 
}



const ProjectTab = ({ project }: Props) => {
  
     
    
    return (

          <Box
        
        sx={{
        
        
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        
          height:"78vh",
          flexWrap: "wrap",
          gap: 1,
        }}
      >
        <Card
        elevation={0}
        sx={{
          maxWidth: 700,
          width: "100%",
          borderRadius: 4,
          p: 4,
          backdropFilter: "blur(12px)",
         boxShadow:"none",
            background:"transparent",
          textAlign: "center",
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          {project.photo && (
            <Box sx={{ display: "flex", justifyContent: "center", mb: 3 }}>
              <img
                src={project.photo!}
                alt="Project"
                style={{
                  width: 150,
                  height: 150,
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: "4px solid rgba(255,255,255,0.4)",
                  boxShadow: "0 4px 20px rgba(0, 0, 0, 0.1)",
                }}
              />
            </Box>
          )}

          <Typography
            variant="h4"
            sx={{
              fontWeight: "bold",
              color: "text.primary",
              mb: 1,
            }}
          >
            {project.name}
          </Typography>

          <Chip
            label={project.active ? "Activo" : "Inactivo"}
            color={project.active ? "success" : "error"}
            sx={{
              mb: 3,
              fontWeight: "bold",
              textTransform: "uppercase",
              letterSpacing: 0.5,
            }}
          />
        </Box>

        <Divider sx={{ mb: 3 }} />

        <CardContent
          sx={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 2,
            textAlign: "center",
            alignItems:"center"
          }}
        >
          <Box>
            <Typography variant="subtitle2" color="text.secondary">
              Descripción
            </Typography>
            <Typography variant="body1" color="text.primary">
              {project.description || "Sin descripción"}
            </Typography>
          </Box>

          <Box>
            <Typography variant="subtitle2" color="text.secondary">
              Prioridad
            </Typography>
            <Chip
              label={project.priority}
              color={
                project.priority === "Alta"
                  ? "error"
                  : project.priority === "Media"
                  ? "warning"
                  : "success"
              }
              size="small"
              sx={{ mt: 0.5 }}
            />
          </Box>

          <Box>
            <Typography variant="subtitle2" color="text.secondary">
              Fecha de creación
            </Typography>
            <Typography variant="body1" color="text.primary">
              {new Date(project.date_created!).toLocaleDateString()}
            </Typography>
          </Box>

          <Box>
            <Typography variant="subtitle2" color="text.secondary">
              Estado
            </Typography>
            <Typography
              variant="body1"
              sx={{
                color: project.active ? "success.main" : "error.main",
                fontWeight: "bold",
              }}
            >
              {project.active ? "Activo" : "Inactivo"}
            </Typography>
          </Box>
           <Box>
            <Typography variant="subtitle2" color="text.secondary">
             Total de tareas
            </Typography>
             <Typography
              variant="body1"
              sx={{
               
                fontWeight: "bold",
              }}
            >
           {project.columns?.reduce((acc, column) => acc + (column.tasks?.length || 0), 0)}

            </Typography>
          </Box>

                 <Box>
            <Typography variant="subtitle2" color="text.secondary">
           Template
            </Typography>
             <Typography
              variant="body1"
              sx={{
               
                fontWeight: "bold",
              }}
            >
          {project.template}

            </Typography>
          </Box>
        </CardContent>
      </Card>
    
        
      </Box>

    );
};

export default ProjectTab;



