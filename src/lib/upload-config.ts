export const MAX_IMAGE_UPLOAD_BYTES = 5 * 1024 * 1024;

const SUPPORTED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

export function isSupportedImageMimeType(mimeType: string) {
  return SUPPORTED_IMAGE_TYPES.has(mimeType);
}
