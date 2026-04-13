import { NextResponse } from "next/server";
import {
  getUploadMimeTypeFromFileName,
  readStoredUpload,
} from "@/lib/uploads";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ fileName: string }> },
) {
  const { fileName } = await context.params;

  try {
    const fileBuffer = await readStoredUpload(fileName);

    return new NextResponse(fileBuffer, {
      headers: {
        "Content-Type": getUploadMimeTypeFromFileName(fileName),
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return NextResponse.json(
      { message: "No encontramos el archivo solicitado." },
      { status: 404 },
    );
  }
}
