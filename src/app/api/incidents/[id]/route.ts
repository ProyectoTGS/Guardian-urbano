import { NextRequest, NextResponse } from "next/server";
import { requestHasAdminAccess } from "@/lib/admin-auth";
import { getCategoryById } from "@/lib/catalog";
import { getPublicCoordinates } from "@/lib/geo";
import { incidentInclude, toIncidentDTO } from "@/lib/incidents";
import { prisma } from "@/lib/prisma";
import { deleteLocalUploadByUrl } from "@/lib/uploads";
import { sanitizeText } from "@/lib/utils";
import { adminIncidentUpdateSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const incident = await prisma.incident.findFirst({
    where: {
      OR: [{ id }, { publicId: id }],
    },
    include: incidentInclude,
  });

  if (!incident) {
    return NextResponse.json({ message: "Reporte no encontrado." }, { status: 404 });
  }

  return NextResponse.json({ incident: toIncidentDTO(incident) });
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  if (!requestHasAdminAccess(request)) {
    return NextResponse.json(
      { message: "Acceso admin demo requerido." },
      { status: 401 },
    );
  }

  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = adminIncidentUpdateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { message: "No se pudo actualizar el reporte.", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const existing = await prisma.incident.findFirst({
    where: { OR: [{ id }, { publicId: id }] },
    include: {
      attachments: true,
    },
  });

  if (!existing) {
    return NextResponse.json({ message: "Reporte no encontrado." }, { status: 404 });
  }

  const input = parsed.data;
  const nextStatus =
    input.status ??
    (input.isDuplicate ? "DUPLICADO" : input.isRejected ? "RECHAZADO" : undefined);
  const nextCategory =
    input.categoryId !== undefined
      ? (await prisma.incidentCategory.findUnique({ where: { id: input.categoryId } })) ??
        getCategoryById(input.categoryId)
      : null;

  if (input.categoryId && !nextCategory) {
    return NextResponse.json(
      { message: "La categoria seleccionada no existe." },
      { status: 400 },
    );
  }

  if (input.zoneId) {
    const zone = await prisma.zone.findUnique({ where: { id: input.zoneId } });
    if (!zone) {
      return NextResponse.json(
        { message: "La zona seleccionada no existe." },
        { status: 400 },
      );
    }
  }

  const nextCategoryId = input.categoryId ?? existing.categoryId;
  const nextSeverity =
    input.severity ??
    (input.categoryId ? nextCategory?.severity ?? existing.severity : existing.severity);
  const nextLat = input.lat ?? existing.lat;
  const nextLng = input.lng ?? existing.lng;
  const nextIsSensitive =
    typeof input.isSensitive === "boolean" ? input.isSensitive : existing.isSensitive;
  const shouldRefreshPublicLocation =
    input.lat !== undefined ||
    input.lng !== undefined ||
    input.isSensitive !== undefined ||
    input.categoryId !== undefined;
  const nextPublicCoordinates = shouldRefreshPublicLocation
    ? getPublicCoordinates(
        nextLat,
        nextLng,
        nextIsSensitive,
        `${nextCategoryId}-${existing.publicId}`,
      )
    : {
        publicLat: existing.publicLat,
        publicLng: existing.publicLng,
      };
  const currentAttachment = existing.attachments[0] ?? null;
  const hasAttachmentUpdate =
    input.attachmentUrl !== undefined ||
    input.attachmentName !== undefined ||
    input.attachmentMimeType !== undefined ||
    input.attachmentSizeBytes !== undefined;
  const nextAttachmentUrl =
    input.attachmentUrl === undefined
      ? currentAttachment?.url ?? null
      : input.attachmentUrl;
  const nextAttachmentName =
    input.attachmentName === undefined
      ? currentAttachment?.fileName ?? null
      : input.attachmentName
        ? sanitizeText(input.attachmentName)
        : null;
  const nextAttachmentMimeType =
    input.attachmentMimeType === undefined
      ? currentAttachment?.mimeType ?? null
      : input.attachmentMimeType;
  const nextAttachmentSizeBytes =
    input.attachmentSizeBytes === undefined
      ? currentAttachment?.sizeBytes ?? null
      : input.attachmentSizeBytes;
  const shouldKeepAttachment = Boolean(nextAttachmentUrl || nextAttachmentName);

  const incident = await prisma.incident.update({
    where: { id: existing.id },
    data: {
      ...(input.categoryId ? { categoryId: nextCategoryId } : {}),
      ...(input.severity !== undefined ? { severity: nextSeverity } : {}),
      ...(input.comment !== undefined ? { comment: sanitizeText(input.comment) } : {}),
      ...(input.zoneId ? { zoneId: input.zoneId } : {}),
      ...(shouldRefreshPublicLocation
        ? {
            lat: nextLat,
            lng: nextLng,
            publicLat: nextPublicCoordinates.publicLat,
            publicLng: nextPublicCoordinates.publicLng,
          }
        : {}),
      ...(nextStatus ? { status: nextStatus } : {}),
      ...(typeof input.isSensitive === "boolean"
        ? { isSensitive: input.isSensitive }
        : {}),
      ...(typeof input.isDuplicate === "boolean"
        ? { isDuplicate: input.isDuplicate }
        : {}),
      ...(typeof input.isValidated === "boolean"
        ? { isValidated: input.isValidated }
        : {}),
      ...(typeof input.isRejected === "boolean"
        ? { isRejected: input.isRejected }
        : {}),
      ...(nextStatus === "DUPLICADO" ? { isDuplicate: true } : {}),
      ...(nextStatus === "RECHAZADO" ? { isRejected: true } : {}),
      ...(hasAttachmentUpdate
        ? currentAttachment
          ? shouldKeepAttachment
            ? {
                attachments: {
                  update: {
                    where: { id: currentAttachment.id },
                    data: {
                      fileName:
                        nextAttachmentName ??
                        sanitizeText(currentAttachment.fileName),
                      mimeType: nextAttachmentMimeType ?? undefined,
                      url: nextAttachmentUrl ?? undefined,
                      sizeBytes: nextAttachmentSizeBytes ?? undefined,
                    },
                  },
                },
              }
            : {
                attachments: {
                  deleteMany: {
                    id: currentAttachment.id,
                  },
                },
              }
          : shouldKeepAttachment
            ? {
                attachments: {
                  create: {
                    fileName:
                      nextAttachmentName ??
                      (nextAttachmentUrl
                        ? sanitizeText(nextAttachmentUrl.split("/").pop() ?? "adjunto")
                        : "adjunto"),
                    mimeType: nextAttachmentMimeType ?? "image/jpeg",
                    url: nextAttachmentUrl ?? undefined,
                    sizeBytes: nextAttachmentSizeBytes ?? undefined,
                  },
                },
              }
            : {}
        : {}),
      ...(nextStatus && nextStatus !== existing.status
        ? {
            history: {
              create: {
                fromStatus: existing.status,
                toStatus: nextStatus,
                actor: "operador-demo",
                note: input.note ? sanitizeText(input.note) : "Cambio de estado desde panel admin.",
              },
            },
          }
        : {}),
      ...(input.note
        ? {
            adminNotes: {
              create: {
                author: "operador-demo",
                body: sanitizeText(input.note),
              },
            },
          }
        : {}),
    },
    include: incidentInclude,
  });

  const updatedAttachmentUrl = incident.attachments[0]?.url ?? null;
  if (currentAttachment?.url && currentAttachment.url !== updatedAttachmentUrl) {
    await deleteLocalUploadByUrl(currentAttachment.url);
  }

  return NextResponse.json({ incident: toIncidentDTO(incident, { includePrivate: true }) });
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  if (!requestHasAdminAccess(request)) {
    return NextResponse.json(
      { message: "Acceso admin demo requerido." },
      { status: 401 },
    );
  }

  const { id } = await context.params;
  const existing = await prisma.incident.findFirst({
    where: { OR: [{ id }, { publicId: id }] },
    select: {
      id: true,
      publicId: true,
      attachments: {
        select: {
          url: true,
        },
      },
    },
  });

  if (!existing) {
    return NextResponse.json({ message: "Reporte no encontrado." }, { status: 404 });
  }

  await prisma.incident.delete({
    where: { id: existing.id },
  });

  await Promise.all(existing.attachments.map((attachment) => deleteLocalUploadByUrl(attachment.url)));

  return NextResponse.json({
    deletedId: existing.id,
    deletedPublicId: existing.publicId,
    message: "Reporte eliminado del panel admin demo.",
  });
}
