export type ApiCategory = {
  id: string;
  group: string;
  name: string;
  severity: number;
  isCritical?: boolean;
  isSensitive?: boolean;
};

export type ApiZone = {
  id: string;
  name: string;
  population: number;
  areaKm2: number;
  centerLat: number;
  centerLng: number;
};

export type ApiIncident = {
  id: string;
  publicId: string;
  categoryId: string;
  category: ApiCategory;
  severity: number;
  comment: string;
  lat: number;
  lng: number;
  privateLat?: number;
  privateLng?: number;
  zone: ApiZone;
  createdAt: string;
  updatedAt: string;
  incidentAt: string | null;
  createdAtLabel: string;
  status: string;
  confidenceScore: number;
  source: string;
  isDuplicate: boolean;
  isSensitive: boolean;
  isValidated: boolean;
  isRejected: boolean;
  flags: Record<string, unknown>;
  publicLocationNote: string;
  attachmentCount: number;
  attachmentPreviewUrl?: string | null;
  attachments?: Array<{
    id: string;
    fileName: string;
    mimeType?: string | null;
    url?: string | null;
    sizeBytes?: number | null;
    createdAt: string;
  }>;
  history: Array<{
    id: string;
    fromStatus: string | null;
    toStatus: string;
    actor: string;
    note: string | null;
    createdAt: string;
  }>;
  adminNotes?: Array<{
    id: string;
    author: string;
    body: string;
    createdAt: string;
  }>;
};

export type ReportPayload = {
  categoryId: string;
  comment: string;
  lat: number;
  lng: number;
  reporterKey: string;
  attachmentName?: string | null;
  attachmentUrl?: string | null;
  attachmentMimeType?: string | null;
  attachmentSizeBytes?: number | null;
  incidentAt?: string | null;
};
