import { PrismaClient } from "@prisma/client";
import { INCIDENT_CATEGORIES } from "../src/lib/catalog";
import { DEMO_ZONES } from "../src/lib/demo-zones";
import { getPublicCoordinates } from "../src/lib/geo";

const prisma = new PrismaClient();
const TOTAL_INCIDENTS = 180;

const weightedStatuses = [
  "RECIBIDO",
  "RECIBIDO",
  "VALIDANDO",
  "VALIDANDO",
  "EN_CURSO",
  "EN_CURSO",
  "RESUELTO",
  "RESUELTO",
  "CERRADO_SIN_ACCION",
  "RECHAZADO",
  "DUPLICADO",
] as const;

const groupCommentTemplates: Record<string, string[]> = {
  Seguridad: [
    "Vecinos de {zone} indican que el hecho se repite en distintos horarios.",
    "El incidente genera preocupacion y se solicita validacion del area operativa.",
    "Se reporta para dejar trazabilidad y activar revision de cuadrilla o patrulla.",
    "La situacion se observo cerca de una esquina concurrida de {zone}.",
  ],
  "Tránsito": [
    "El punto afecta la circulacion y genera maniobras bruscas en {zone}.",
    "Conductores y peatones marcaron riesgo operativo en esta cuadra.",
    "La situacion empeora en hora pico y conviene intervenir pronto.",
    "Se reporta como incidente vial reiterado en la zona.",
  ],
  Infraestructura: [
    "El desperfecto afecta el paso peatonal y requiere revision tecnica.",
    "Se observa deterioro sostenido y riesgo de que la situacion empeore.",
    "El incidente impacta la circulacion y necesita senalizacion adicional.",
    "Vecinos piden intervencion antes de que el dano escale.",
  ],
  Higiene: [
    "La acumulacion genera mal olor y afecta el uso cotidiano del sector.",
    "Se observa persistencia del problema durante varios dias.",
    "La situacion empeora con lluvia y necesita respuesta municipal.",
    "Vecinos dejaron aviso informal y se solicita registro formal.",
  ],
  "Social / Salud / Animales": [
    "Se solicita intervencion con criterio de cuidado y asistencia.",
    "El caso fue reportado por vecinos que pidieron respuesta rapida.",
    "La situacion requiere validacion sensible y seguimiento responsable.",
    "Se deja trazabilidad para coordinacion con el area correspondiente.",
  ],
  Otros: [
    "Caso no contemplado en el catalogo principal. Se suma contexto para revision.",
    "Se trata de un reclamo urbano general relevado por vecinos de {zone}.",
    "El reporte se envia para evaluar derivacion al area adecuada.",
    "Situacion diversa en espacio publico, con necesidad de evaluacion operativa.",
  ],
};

const duplicateScenarios = [
  {
    key: "palermo-baches",
    zoneId: "palermo",
    categoryId: "infra-bache",
    indices: [18, 19, 20, 21],
    latOffset: 0.0021,
    lngOffset: -0.0016,
    reason: "Coincidencia demo por baches reiterados en un mismo corredor de Palermo.",
  },
  {
    key: "belgrano-ruido",
    zoneId: "belgrano",
    categoryId: "otros-ruido-molesto",
    indices: [74, 75, 76],
    latOffset: -0.0018,
    lngOffset: 0.0019,
    reason: "Coincidencia demo por reclamos repetidos de ruido molesto en Belgrano.",
  },
  {
    key: "microcentro-objeto",
    zoneId: "microcentro",
    categoryId: "otros-objeto-sospechoso",
    indices: [132, 133],
    latOffset: 0.0012,
    lngOffset: 0.0014,
    reason: "Coincidencia demo por reportes cercanos de objeto sospechoso en Microcentro.",
  },
  {
    key: "caballito-basural",
    zoneId: "caballito",
    categoryId: "higiene-basural",
    indices: [154, 155, 156],
    latOffset: -0.002,
    lngOffset: -0.0015,
    reason: "Coincidencia demo por basural recurrente y fotos similares en Caballito.",
  },
] as const;

function pickFrom<T>(items: readonly T[], index: number, offset = 0) {
  return items[(index + offset) % items.length];
}

function buildCreatedAt(now: Date, index: number) {
  const bucket = index % 12;
  let hoursAgo = 0;

  if (bucket <= 2) {
    hoursAgo = 1 + ((index * 5) % 18);
  } else if (bucket <= 7) {
    hoursAgo = 24 + ((index * 11) % (24 * 6));
  } else {
    hoursAgo = 24 * 7 + ((index * 13) % (24 * 24));
  }

  return new Date(now.getTime() - hoursAgo * 60 * 60 * 1000);
}

function buildComment(group: string, zoneName: string, index: number) {
  const templates = groupCommentTemplates[group] ?? groupCommentTemplates.Otros;
  return pickFrom(templates, index, zoneName.length).replaceAll("{zone}", zoneName);
}

async function main() {
  await prisma.adminNote.deleteMany();
  await prisma.incidentStatusHistory.deleteMany();
  await prisma.incidentAttachment.deleteMany();
  await prisma.incident.deleteMany();
  await prisma.duplicateCluster.deleteMany();
  await prisma.reporterProfile.deleteMany();
  await prisma.incidentCategory.deleteMany();
  await prisma.zone.deleteMany();
  await prisma.metricsSnapshot.deleteMany();

  await prisma.incidentCategory.createMany({
    data: INCIDENT_CATEGORIES.map((category) => ({
      id: category.id,
      group: category.group,
      name: category.name,
      severity: category.severity,
      isCritical: Boolean(category.isCritical),
      isSensitive: Boolean(category.isSensitive),
    })),
  });

  await prisma.zone.createMany({
    data: DEMO_ZONES,
  });

  const reporter = await prisma.reporterProfile.create({
    data: {
      deviceKey: "seed-device-profile",
      pseudonym: "Vecino demo",
    },
  });

  const duplicateClusters = await Promise.all(
    duplicateScenarios.map((scenario) =>
      prisma.duplicateCluster.create({
        data: {
          reason: scenario.reason,
        },
      }),
    ),
  );

  const duplicateClusterMap = new Map(
    duplicateScenarios.map((scenario, index) => [scenario.key, duplicateClusters[index]]),
  );

  const now = new Date();

  for (let index = 0; index < TOTAL_INCIDENTS; index += 1) {
    const zone = DEMO_ZONES[(index * 3 + Math.floor(index / 7)) % DEMO_ZONES.length];
    const baseCategory =
      INCIDENT_CATEGORIES[(index * 11 + Math.floor(index / 3)) % INCIDENT_CATEGORIES.length];
    const duplicateScenario = duplicateScenarios.find((scenario) =>
      scenario.indices.some((candidate) => candidate === index),
    );
    const seedCategory = duplicateScenario
      ? (INCIDENT_CATEGORIES.find((item) => item.id === duplicateScenario.categoryId) ??
        baseCategory)
      : baseCategory;
    const currentZone = duplicateScenario
      ? (DEMO_ZONES.find((item) => item.id === duplicateScenario.zoneId) ?? zone)
      : zone;

    const createdAt = buildCreatedAt(now, index);
    const incidentAt = new Date(
      createdAt.getTime() - (15 + (index % 6) * 12) * 60 * 1000,
    );
    const duplicateLeader = duplicateScenario?.indices[0] === index;
    const status = duplicateScenario
      ? duplicateLeader
        ? pickFrom(["VALIDANDO", "EN_CURSO"] as const, index)
        : "DUPLICADO"
      : pickFrom(weightedStatuses, index, currentZone.name.length);

    const lat = duplicateScenario
      ? currentZone.centerLat + duplicateScenario.latOffset + (index % 2) * 0.00018
      : currentZone.centerLat + Math.sin(index * 1.37) * 0.0062;
    const lng = duplicateScenario
      ? currentZone.centerLng + duplicateScenario.lngOffset - (index % 3) * 0.00014
      : currentZone.centerLng + Math.cos(index * 1.91) * 0.0062;
    const isSensitive = Boolean(seedCategory.isSensitive);
    const { publicLat, publicLng } = getPublicCoordinates(
      lat,
      lng,
      isSensitive,
      `${seedCategory.id}-${index}`,
    );
    const publicId = `GU-${String(1000 + index).padStart(5, "0")}`;
    const flags = {
      publicLocation: isSensitive ? "offset" : "rounded",
      demo: true,
      duplicateCandidate: Boolean(duplicateScenario),
      seededCategoryGroup: seedCategory.group,
    };
    const duplicateCluster = duplicateScenario
      ? duplicateClusterMap.get(duplicateScenario.key)
      : undefined;

    await prisma.incident.create({
      data: {
        publicId,
        categoryId: seedCategory.id,
        reporterId: reporter.id,
        zoneId: currentZone.id,
        duplicateClusterId: duplicateCluster?.id,
        severity: seedCategory.severity,
        comment: buildComment(seedCategory.group, currentZone.name, index),
        lat,
        lng,
        publicLat,
        publicLng,
        createdAt,
        incidentAt,
        status,
        confidenceScore: Math.min(0.97, 0.55 + ((index * 7) % 10) * 0.04),
        source: "SEED",
        isDuplicate: Boolean(duplicateScenario && !duplicateLeader),
        isSensitive,
        isValidated: ["EN_CURSO", "RESUELTO", "CERRADO_SIN_ACCION"].includes(status),
        isRejected: status === "RECHAZADO",
        flagsJson: JSON.stringify(flags),
        attachments:
          index % 7 === 0 || (duplicateScenario && duplicateLeader)
            ? {
                create: {
                  fileName: `evidencia-demo-${index}.jpg`,
                  mimeType: "image/jpeg",
                  url: "/demo/evidencia-placeholder.jpg",
                  sizeBytes: 240000 + index * 137,
                },
              }
            : undefined,
        history: {
          create: [
            {
              fromStatus: null,
              toStatus: "RECIBIDO",
              actor: "seed",
              note: "Caso creado como dato demo.",
              createdAt,
            },
            ...(status !== "RECIBIDO"
              ? [
                  {
                    fromStatus: "RECIBIDO",
                    toStatus: status,
                    actor: "operador-demo",
                    note: duplicateScenario
                      ? "Transicion demo dentro de un cluster de posibles duplicados."
                      : "Transicion precargada para mostrar trazabilidad operativa.",
                    createdAt: new Date(createdAt.getTime() + 45 * 60 * 1000),
                  },
                ]
              : []),
          ],
        },
        adminNotes:
          index % 6 === 0 || status === "RECHAZADO"
            ? {
                create: {
                  author: "operador-demo",
                  body:
                    status === "RECHAZADO"
                      ? "Caso descartado en revision demo por inconsistencia o falta de evidencia."
                      : "Revisar prioridad, trazabilidad y posible derivacion a cuadrilla.",
                  createdAt: new Date(createdAt.getTime() + 60 * 60 * 1000),
                },
              }
            : undefined,
      },
    });
  }

  await prisma.metricsSnapshot.create({
    data: {
      window: "30d",
      payload: JSON.stringify({
        note: "Snapshot demo. La UI calcula metricas dinamicamente desde incidentes.",
        seededIncidents: TOTAL_INCIDENTS,
      }),
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
