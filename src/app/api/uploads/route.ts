import { NextResponse } from "next/server";
import { isSupportedImageMimeType, MAX_IMAGE_UPLOAD_BYTES } from "@/lib/upload-config";
import { persistImageUpload } from "@/lib/uploads";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const formData = await request.formData().catch(() => null);
  const fileEntry = formData?.get("file");

  if (!(fileEntry instanceof File)) {
    return NextResponse.json(
      { message: "No encontramos una imagen para subir." },
      { status: 400 },
    );
  }

  if (!isSupportedImageMimeType(fileEntry.type)) {
    return NextResponse.json(
      { message: "Solo se permiten imagenes JPG, PNG, WEBP o GIF." },
      { status: 400 },
    );
  }

  if (fileEntry.size > MAX_IMAGE_UPLOAD_BYTES) {
    return NextResponse.json(
      { message: "La imagen supera el limite de 5 MB para esta demo." },
      { status: 400 },
    );
  }

  const saved = await persistImageUpload(fileEntry);
  const originalFileName = fileEntry.name.slice(0, 120);

  return NextResponse.json({
    url: saved.publicUrl,
    storedFileName: saved.storedFileName,
    originalFileName,
    mimeType: saved.mimeType,
    sizeBytes: saved.sizeBytes,
  });
}
