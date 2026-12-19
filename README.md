# Test Task

Test Task es una aplicación web para planificar proyectos, coordinar equipos y dar seguimiento al trabajo. Reúne tableros, tareas, planificación, evidencias y revisiones en una sola plataforma.

## Funcionalidades

- **Gestión de proyectos:** organiza proyectos, participantes, responsables, permisos, etiquetas y proyectos archivados.
- **Tableros y tareas:** agrupa tareas por columnas y administra asignados, prioridad, fechas, duración y progreso.
- **Planificación visual:** consulta cronogramas Gantt y dependencias entre tareas.
- **Colaboración:** comparte comentarios, respuestas, reacciones, archivos y evidencias.
- **Revisión de trabajo:** evalúa tareas, consulta indicadores y descarga informes.
- **Plantillas y espacios de trabajo:** reutiliza estructuras de proyectos y revisa proyectos y tareas asignados.
- **Actividad en tiempo real:** recibe actualizaciones y notificaciones mediante WebSockets.
- **Autenticación:** acceso con correo y contraseña o con Google.

## Tecnologías

| Área | Tecnologías |
| --- | --- |
| Frontend | React 19, TypeScript, Vite |
| UI | Material UI |
| Estado y rutas | Redux Toolkit, React Router |
| HTTP y formularios | Axios, Formik, Yup |
| Planificación y visualización | SVAR Gantt, Recharts |
| Backend | Django REST Framework, Django Channels, Daphne |
| Tiempo real | Redis, WebSockets |

## Requisitos

- Node.js 20 LTS.
- El backend de Test Task disponible en `http://localhost:8000`.

El backend está en el directorio hermano `test_task_back`. Desde esa carpeta, en PowerShell:

```powershell
.\start-server.ps1
```

El script inicia Daphne y comprueba Redis. Para más información sobre la configuración y los canales en tiempo real, consulta el `README.md` del repositorio backend.

## Configuración local

Desde la raíz de este proyecto:

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm install
npm run dev
```

Configura las URLs locales en `.env`. Usa el mismo hostname (`localhost`) para la aplicación y el API; no mezcles `localhost` con `127.0.0.1`, ya que las cookies de sesión y CSRF dependen de ello.

```dotenv
VITE_APP_TITLE=Test Task
VITE_APP_BASE_URL=http://localhost:3000/
VITE_API_URL=http://localhost:8000/
```

La aplicación de desarrollo queda disponible en `http://localhost:3000`.

## Comandos

```powershell
npm run dev       # Inicia Vite
npm run lint      # Ejecuta ESLint
npm run build     # Comprueba TypeScript y genera la compilación
npm run preview   # Sirve la compilación localmente
```

## Estructura

```text
src/
├── core/                 # API, componentes compartidos, tema y utilidades
├── main/                 # Configuración, rutas y layout principal
└── modules/              # Proyectos, tareas, usuarios, plantillas y espacios
    ├── application/      # Servicios y casos de uso
    ├── domain/           # Modelos y contratos
    ├── infrastructure/   # Integraciones y acceso a datos
    └── presentation/     # Páginas y componentes de interfaz
```

## Capturas

<table>
  <tr>
    <td><img src="docs/screenshots/home-overview.png" alt="Panel de inicio" width="100%"></td>
    <td><img src="docs/screenshots/project-summary.png" alt="Resumen del proyecto" width="100%"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/kanban.png" alt="Tablero Kanban" width="100%"></td>
    <td><img src="docs/screenshots/calendar.png" alt="Calendario de tareas" width="100%"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/gantt.png" alt="Diagrama de Gantt" width="100%"></td>
    <td><img src="docs/screenshots/task-review.png" alt="Evaluación de tareas" width="100%"></td>
  </tr>
</table>
