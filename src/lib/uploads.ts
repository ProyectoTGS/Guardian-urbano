import { mkdir, readFile, unlink, writeFile } from "fs/promises";
import path from "path";
import { generateId } from "./generate-id";

const DEFAULT_UPLOADS_PUBLIC_DIR = path.join(process.cwd(), "public", "uploads");
const CONFIGURED_UPLOADS_DIR = process.env.UPLOADS_STORAGE_DIR?.trim();

export const UPLOADS_PUBLIC_DIR = DEFAULT_UPLOADS_PUBLIC_DIR;
export const UPLOADS_STORAGE_DIR = CONFIGURED_UPLOADS_DIR
  ? path.resolve(CONFIGURED_UPLOADS_DIR)
  : DEFAULT_UPLOADS_PUBLIC_DIR;
export const UPLOADS_USE_API_URLS =
  path.resolve(UPLOADS_STORAGE_DIR) !== path.resolve(DEFAULT_UPLOADS_PUBLIC_DIR);

const EXTENSION_TO_MIME_TYPE: Record<string, string> = {
  ".gif": "image/gif",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

export function createUploadFileName(originalName: string) {
  const extension = path.extname(originalName).toLowerCase() || ".jpg";
  return `${generateId("upload")}${extension}`;
}

export function getUploadPublicUrl(storedFileName: string) {
  return UPLOADS_USE_API_URLS
    ? `/api/uploads/${encodeURIComponent(storedFileName)}`
    : `/uploads/${encodeURIComponent(storedFileName)}`;
}

export function getUploadMimeTypeFromFileName(fileName: string) {
  const extension = path.extname(fileName).toLowerCase();
  return EXTENSION_TO_MIME_TYPE[extension] ?? "application/octet-stream";
}

export function resolveUploadFilePath(fileName: string) {
  const safeName = path.basename(fileName);
  return path.join(UPLOADS_STORAGE_DIR, safeName);
}

export function extractUploadFileNameFromUrl(url: string | null | undefined) {
  if (!url) return null;

  const publicMatch = url.match(/^\/uploads\/([^/?#]+)$/);
  if (publicMatch) {
    return decodeURIComponent(publicMatch[1]);
  }

  const apiMatch = url.match(/^\/api\/uploads\/([^/?#]+)$/);
  if (apiMatch) {
    return decodeURIComponent(apiMatch[1]);
  }

  return null;
}

export async function persistImageUpload(file: File) {
  await mkdir(UPLOADS_STORAGE_DIR, { recursive: true });

  const storedFileName = createUploadFileName(file.name);
  const targetPath = resolveUploadFilePath(storedFileName);
  const bytes = Buffer.from(await file.arrayBuffer());

  await writeFile(targetPath, bytes);

  return {
    storedFileName,
    publicUrl: getUploadPublicUrl(storedFileName),
    sizeBytes: bytes.byteLength,
    mimeType: file.type,
  };
}

export async function readStoredUpload(fileName: string) {
  const targetPath = resolveUploadFilePath(fileName);
  return readFile(targetPath);
}

export async function deleteLocalUploadByUrl(url: string | null | undefined) {
  const fileName = extractUploadFileNameFromUrl(url);
  if (!fileName) return;

  const targetPath = resolveUploadFilePath(fileName);
  await unlink(targetPath).catch(() => undefined);
}
