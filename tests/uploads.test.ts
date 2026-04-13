import { describe, expect, it } from "vitest";
import { isSupportedImageMimeType, MAX_IMAGE_UPLOAD_BYTES } from "../src/lib/upload-config";
import { createUploadFileName } from "../src/lib/uploads";

describe("upload helpers", () => {
  it("accepts supported image mime types", () => {
    expect(isSupportedImageMimeType("image/jpeg")).toBe(true);
    expect(isSupportedImageMimeType("image/png")).toBe(true);
    expect(isSupportedImageMimeType("application/pdf")).toBe(false);
  });

  it("creates unique-ish file names preserving the extension", () => {
    const first = createUploadFileName("evidencia.png");
    const second = createUploadFileName("evidencia.png");

    expect(first).toMatch(/^upload-/);
    expect(first.endsWith(".png")).toBe(true);
    expect(second.endsWith(".png")).toBe(true);
    expect(first).not.toBe(second);
  });

  it("keeps a 5 MB image limit for the demo", () => {
    expect(MAX_IMAGE_UPLOAD_BYTES).toBe(5 * 1024 * 1024);
  });
});
