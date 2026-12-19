import Avatar, { AvatarProps } from "@mui/material/Avatar";
import { useProtectedImage } from "@/core/ui/hooks/useProtectedImage";

interface Props extends AvatarProps {
  /** URL o ruta del archivo protegido en /media/. */
  source?: string | null;
}

/**
 * Avatar que carga la foto con el cliente autenticado. Si no hay foto o la
 * descarga falla, MUI renderiza los children (normalmente las iniciales).
 */
const ProtectedAvatar = ({ source, alt, children, ...rest }: Props) => {
  const src = useProtectedImage(source);

  return (
    <Avatar src={src || undefined} alt={alt} {...rest}>
      {children}
    </Avatar>
  );
};

export default ProtectedAvatar;
