import type { Prisma } from "@prisma/client";
import { formatDate } from "@/lib/utils";

export const incidentInclude = {
  category: true,
  zone: true,
  attachments: true,
  history: {
    orderBy: {
      createdAt: "asc",
    },
  },
  adminNotes: {
    orderBy: {
      createdAt: "desc",
    },
  },
} satisfies Prisma.IncidentInclude;

export type IncidentWithRelations = Prisma.IncidentGetPayload<{
  include: typeof incidentInclude;
}>;

export function toIncidentDTO(
  incident: IncidentWithRelations,
  options: { includePrivate?: boolean } = {},
) {
  return {
    id: incident.id,
    publicId: incident.publicId,
    categoryId: incident.categoryId,
    category: incident.category,
    severity: incident.severity,
    comment: incident.comment,
    lat: incident.publicLat,
    lng: incident.publicLng,
    privateLat: options.includePrivate ? incident.lat : undefined,
    privateLng: options.includePrivate ? incident.lng : undefined,
    zone: incident.zone,
    createdAt: incident.createdAt.toISOString(),
    updatedAt: incident.updatedAt.toISOString(),
    incidentAt: incident.incidentAt?.toISOString() ?? null,
    createdAtLabel: formatDate(incident.createdAt),
    status: incident.status,
    confidenceScore: incident.confidenceScore,
    source: incident.source,
    isDuplicate: incident.isDuplicate,
    isSensitive: incident.isSensitive,
    isValidated: incident.isValidated,
    isRejected: incident.isRejected,
    flags: parseFlags(incident.flagsJson),
    publicLocationNote: incident.isSensitive
      ? "Ubicación aproximada por privacidad"
      : "Ubicación pública redondeada",
    attachmentCount: incident.attachments.length,
    attachmentPreviewUrl: incident.attachments[0]?.url ?? null,
    attachments: options.includePrivate
      ? incident.attachments.map((attachment) => ({
          id: attachment.id,
          fileName: attachment.fileName,
          mimeType: attachment.mimeType,
          url: attachment.url,
          sizeBytes: attachment.sizeBytes,
          createdAt: attachment.createdAt.toISOString(),
        }))
      : undefined,
    history: incident.history.map((entry) => ({
      id: entry.id,
      fromStatus: entry.fromStatus,
      toStatus: entry.toStatus,
      actor: entry.actor,
      note: entry.note,
      createdAt: entry.createdAt.toISOString(),
    })),
    adminNotes: options.includePrivate
      ? incident.adminNotes.map((note) => ({
          id: note.id,
          author: note.author,
          body: note.body,
          createdAt: note.createdAt.toISOString(),
        }))
      : undefined,
  };
}

function parseFlags(flagsJson: string) {
  try {
    return JSON.parse(flagsJson) as Record<string, unknown>;
  } catch {
    return {};
  }
}
