import { NextResponse } from "next/server";
import { computeCivicMetrics, IRZ_METHODOLOGY } from "@/lib/metrics";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const [zones, incidents] = await Promise.all([
    prisma.zone.findMany(),
    prisma.incident.findMany({
      include: {
        category: true,
      },
    }),
  ]);

  return NextResponse.json({
    metrics: computeCivicMetrics(incidents, zones),
    methodology: IRZ_METHODOLOGY,
  });
}
