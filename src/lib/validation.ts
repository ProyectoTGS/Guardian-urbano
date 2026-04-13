import { z } from "zod";
import { CONVIVENCIA_ERROR_MESSAGE, violatesConvivenciaRules } from "@/lib/moderation";
import { INCIDENT_STATUSES } from "@/lib/status";

const statusValues = INCIDENT_STATUSES.map((status) => status.value) as [
  string,
  ...string[],
];

export const createIncidentSchema = z.object({
  categoryId: z.string().min(3),
  comment: z
    .string()
    .min(6)
    .max(360)
    .refine((value) => !violatesConvivenciaRules(value), {
      message: CONVIVENCIA_ERROR_MESSAGE,
    }),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  reporterKey: z.string().min(8).max(120),
  attachmentName: z.string().max(120).optional().nullable(),
  attachmentUrl: z.string().max(240).optional().nullable(),
  attachmentMimeType: z.string().max(120).optional().nullable(),
  attachmentSizeBytes: z.number().int().positive().max(5 * 1024 * 1024).optional().nullable(),
  incidentAt: z.string().datetime().optional().nullable(),
});

export const adminIncidentUpdateSchema = z.object({
  categoryId: z.string().min(3).optional(),
  severity: z.number().int().min(1).max(10).optional(),
  comment: z.string().min(6).max(360).optional(),
  zoneId: z.string().min(2).optional(),
  lat: z.number().min(-90).max(90).optional(),
  lng: z.number().min(-180).max(180).optional(),
  status: z.enum(statusValues).optional(),
  isSensitive: z.boolean().optional(),
  isDuplicate: z.boolean().optional(),
  isValidated: z.boolean().optional(),
  isRejected: z.boolean().optional(),
  note: z.string().max(500).optional(),
  attachmentUrl: z.string().max(240).optional().nullable(),
  attachmentName: z.string().max(120).optional().nullable(),
  attachmentMimeType: z.string().max(120).optional().nullable(),
  attachmentSizeBytes: z.number().int().positive().max(5 * 1024 * 1024).optional().nullable(),
});

export type CreateIncidentInput = z.infer<typeof createIncidentSchema>;
export type AdminIncidentUpdateInput = z.infer<typeof adminIncidentUpdateSchema>;
