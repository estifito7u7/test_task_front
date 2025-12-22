// src/vite-env.d.ts
/// <reference types="vite/client" />

// ESTA LÍNEA ES LA QUE ARREGLA TODO PARA SIEMPRE
declare module "*.css" {
  const content: string;
  export default content;
}

// También para SCSS, SVG, imágenes, etc. (opcional pero recomendado)
declare module "*.scss" {
  const content: string;
  export default content;
}

declare module "*.svg" {
  import * as React from "react";
  const ReactComponent: React.FunctionComponent<React.SVGProps<SVGSVGElement>>;
  export default ReactComponent;
}

declare module "*.png" {
  const value: string;
  export default value;
}