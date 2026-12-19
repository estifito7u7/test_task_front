export const MAX_IMAGE_UPLOAD_BYTES = 5 * 1024 * 1024;

export const ACCEPTED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const IMAGE_FILE_ACCEPT = ACCEPTED_IMAGE_MIME_TYPES.join(",");

const acceptedImageTypes = new Set<string>(ACCEPTED_IMAGE_MIME_TYPES);

export const validateImageUpload = (file: File): string | null => {
  if (!acceptedImageTypes.has(file.type)) {
    return "Selecciona una imagen JPG, PNG o WEBP.";
  }

  if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
    return "La imagen no puede superar los 5 MiB.";
  }

  return null;
};
