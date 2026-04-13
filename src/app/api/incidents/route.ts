import { NextRequest, NextResponse } from "next/server";
import { requestHasAdminAccess } from "@/lib/admin-auth";
import { getCategoryById } from "@/lib/catalog";
import { findNearestZone, getPublicCoordinates, haversineDistanceKm } from "@/lib/geo";
import { incidentInclude, toIncidentDTO } from "@/lib/incidents";
import { CONVIVENCIA_ERROR_MESSAGE, findBlockedTerm } from "@/lib/moderation";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { sanitizeText } from "@/lib/utils";
import { createIncidentSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const categoryId = searchParams.get("categoryId") || undefined;
  const status = searchParams.get("status") || undefined;
  const zoneId = searchParams.get("zoneId") || undefined;
  const days = Number(searchParams.get("days") ?? "0");
  const ids = searchParams.get("ids")?.split(",").filter(Boolean) ?? [];
  const includePrivate = requestHasAdminAccess(request);

  const incidents = await prisma.incident.findMany({
    where: {
      ...(categoryId ? { categoryId } : {}),
      ...(status ? { status } : {}),
      ...(zoneId ? { zoneId } : {}),
      ...(ids.length > 0 ? { id: { in: ids } } : {}),
      ...(Number.isFinite(days) && days > 0
        ? {
            createdAt: {
              gte: new Date(Date.now() - days * 24 * 60 * 60 * 1000),
            },
          }
        : {}),
    },
    include: incidentInclude,
    orderBy: { createdAt: "desc" },
    take: 120,
  });

  return NextResponse.json({
    incidents: incidents.map((incident) => toIncidentDTO(incident, { includePrivate })),
  });
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = createIncidentSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { message: "Revisá los campos del reporte.", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const input = parsed.data;
  const blockedTerm = findBlockedTerm(input.comment);

  if (blockedTerm) {
    return NextResponse.json(
      {
        message: CONVIVENCIA_ERROR_MESSAGE,
        reason: "CONVIVENCIA_RULE_VIOLATION",
        blockedTerm,
      },
      { status: 400 },
    );
  }

  const rateKey = `${request.headers.get("x-forwarded-for") ?? "local"}:${input.reporterKey}`;
  const rate = checkRateLimit(rateKey);

  if (!rate.allowed) {
    return NextResponse.json(
      {
        message: "Demasiados reportes en poco tiempo. Probá nuevamente en unos minutos.",
        resetAt: new Date(rate.resetAt).toISOString(),
      },
      { status: 429 },
    );
  }

  const category =
    (await prisma.incidentCategory.findUnique({ where: { id: input.categoryId } })) ??
    getCategoryById(input.categoryId);

  if (!category) {
    return NextResponse.json(
      { message: "La categoría seleccionada no existe." },
      { status: 400 },
    );
  }

  const zones = await prisma.zone.findMany();
  const nearestZone = findNearestZone(input.lat, input.lng, zones) ?? zones[0];

  if (!nearestZone) {
    return NextResponse.json(
      { message: "No hay zonas configuradas para asignar el reporte." },
      { status: 500 },
    );
  }

  const duplicateSince = new Date(Date.now() - 6 * 60 * 60 * 1000);
  const candidates = await prisma.incident.findMany({
    where: {
      categoryId: input.categoryId,
      createdAt: { gte: duplicateSince },
    },
    take: 30,
  });
  const duplicateMatch = candidates.find((candidate) => {
    return (
      haversineDistanceKm(
        { lat: input.lat, lng: input.lng },
        { lat: candidate.lat, lng: candidate.lng },
      ) <= 0.12
    );
  });

  let duplicateClusterId = duplicateMatch?.duplicateClusterId ?? null;
  if (duplicateMatch && !duplicateClusterId) {
    const cluster = await prisma.duplicateCluster.create({
      data: {
        reason:
          "Coincidencia lógica por categoría, proximidad menor a 120 m y ventana menor a 6 horas.",
      },
    });
    duplicateClusterId = cluster.id;
    await prisma.incident.update({
      where: { id: duplicateMatch.id },
      data: {
        duplicateClusterId,
        flagsJson: JSON.stringify({
          ...safeJson(duplicateMatch.flagsJson),
          duplicateClusterSeed: true,
        }),
      },
    });
  }

  const isSensitive = Boolean(category.isSensitive);
  const { publicLat, publicLng } = getPublicCoordinates(
    input.lat,
    input.lng,
    isSensitive,
    `${input.categoryId}-${input.reporterKey}`,
  );
  const reporter = await prisma.reporterProfile.upsert({
    where: { deviceKey: input.reporterKey },
    update: {},
    create: {
      deviceKey: input.reporterKey,
      pseudonym: `Vecino ${input.reporterKey.slice(-4).toUpperCase()}`,
    },
  });

  const publicId = `GU-${Date.now().toString().slice(-6)}-${Math.random()
    .toString(36)
    .slice(2, 5)
    .toUpperCase()}`;

  const incident = await prisma.incident.create({
    data: {
      publicId,
      categoryId: input.categoryId,
      reporterId: reporter.id,
      zoneId: nearestZone.id,
      duplicateClusterId: duplicateClusterId ?? undefined,
      severity: category.severity,
      comment: sanitizeText(input.comment),
      lat: input.lat,
      lng: input.lng,
      publicLat,
      publicLng,
      incidentAt: input.incidentAt ? new Date(input.incidentAt) : null,
      status: "RECIBIDO",
      confidenceScore: duplicateMatch ? 0.62 : 0.78,
      source: "USER",
      isDuplicate: Boolean(duplicateMatch),
      isSensitive,
      flagsJson: JSON.stringify({
        publicLocation: isSensitive ? "offset" : "rounded",
        duplicateCandidate: Boolean(duplicateMatch),
        metadataPolicy:
          "Adjuntos demo locales: el prototipo no elimina metadatos de imagen de forma real.",
      }),
      attachments: input.attachmentName
        ? {
            create: {
              fileName: sanitizeText(input.attachmentName),
              mimeType: input.attachmentMimeType ?? "application/octet-stream",
              url: input.attachmentUrl ?? undefined,
              sizeBytes: input.attachmentSizeBytes ?? undefined,
            },
          }
        : undefined,
      history: {
        create: {
          fromStatus: null,
          toStatus: "RECIBIDO",
          actor: "reporter-profile",
          note: duplicateMatch
            ? "Reporte recibido con posible duplicado cercano."
            : "Reporte recibido desde experiencia ciudadana.",
        },
      },
    },
    include: incidentInclude,
  });

  return NextResponse.json(
    {
      incident: toIncidentDTO(incident),
      duplicateCandidate: Boolean(duplicateMatch),
      remainingReports: rate.remaining,
    },
    { status: 201 },
  );
}

function safeJson(value: string) {
  try {
    return JSON.parse(value) as Record<string, unknown>;
  } catch {
    return {};
  }
}
