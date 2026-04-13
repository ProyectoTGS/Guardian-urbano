import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const zones = await prisma.zone.findMany({
    orderBy: { name: "asc" },
  });

  return NextResponse.json({ zones });
}
