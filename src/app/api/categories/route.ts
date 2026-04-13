import { NextResponse } from "next/server";
import { CATEGORY_GROUPS, INCIDENT_CATEGORIES } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json({
    groups: CATEGORY_GROUPS,
    categories: INCIDENT_CATEGORIES,
  });
}
