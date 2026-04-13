import argparse
import sqlite3
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
DB_PATH = ROOT / "prisma" / "dev.db"

SCHEMA_SQL = """
PRAGMA foreign_keys=OFF;

DROP TABLE IF EXISTS "AdminNote";
DROP TABLE IF EXISTS "IncidentStatusHistory";
DROP TABLE IF EXISTS "IncidentAttachment";
DROP TABLE IF EXISTS "Incident";
DROP TABLE IF EXISTS "DuplicateCluster";
DROP TABLE IF EXISTS "ReporterProfile";
DROP TABLE IF EXISTS "IncidentCategory";
DROP TABLE IF EXISTS "Zone";
DROP TABLE IF EXISTS "MetricsSnapshot";

CREATE TABLE "ReporterProfile" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "deviceKey" TEXT NOT NULL,
    "pseudonym" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "IncidentCategory" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "group" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "severity" INTEGER NOT NULL,
    "isCritical" BOOLEAN NOT NULL DEFAULT false,
    "isSensitive" BOOLEAN NOT NULL DEFAULT false
);

CREATE TABLE "Zone" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "population" INTEGER NOT NULL,
    "areaKm2" REAL NOT NULL,
    "centerLat" REAL NOT NULL,
    "centerLng" REAL NOT NULL
);

CREATE TABLE "DuplicateCluster" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "reason" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "Incident" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "publicId" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "reporterId" TEXT,
    "zoneId" TEXT NOT NULL,
    "duplicateClusterId" TEXT,
    "severity" INTEGER NOT NULL,
    "comment" TEXT NOT NULL,
    "lat" REAL NOT NULL,
    "lng" REAL NOT NULL,
    "publicLat" REAL NOT NULL,
    "publicLng" REAL NOT NULL,
    "incidentAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'RECIBIDO',
    "confidenceScore" REAL NOT NULL DEFAULT 0.72,
    "source" TEXT NOT NULL DEFAULT 'USER',
    "isDuplicate" BOOLEAN NOT NULL DEFAULT false,
    "isSensitive" BOOLEAN NOT NULL DEFAULT false,
    "isValidated" BOOLEAN NOT NULL DEFAULT false,
    "isRejected" BOOLEAN NOT NULL DEFAULT false,
    "flagsJson" TEXT NOT NULL DEFAULT '{}',
    CONSTRAINT "Incident_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "IncidentCategory" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Incident_reporterId_fkey" FOREIGN KEY ("reporterId") REFERENCES "ReporterProfile" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Incident_zoneId_fkey" FOREIGN KEY ("zoneId") REFERENCES "Zone" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Incident_duplicateClusterId_fkey" FOREIGN KEY ("duplicateClusterId") REFERENCES "DuplicateCluster" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE TABLE "IncidentAttachment" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "incidentId" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "mimeType" TEXT,
    "url" TEXT,
    "sizeBytes" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "IncidentAttachment_incidentId_fkey" FOREIGN KEY ("incidentId") REFERENCES "Incident" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "IncidentStatusHistory" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "incidentId" TEXT NOT NULL,
    "fromStatus" TEXT,
    "toStatus" TEXT NOT NULL,
    "actor" TEXT NOT NULL DEFAULT 'system',
    "note" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "IncidentStatusHistory_incidentId_fkey" FOREIGN KEY ("incidentId") REFERENCES "Incident" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "AdminNote" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "incidentId" TEXT NOT NULL,
    "author" TEXT NOT NULL DEFAULT 'operador-demo',
    "body" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AdminNote_incidentId_fkey" FOREIGN KEY ("incidentId") REFERENCES "Incident" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "MetricsSnapshot" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "zoneId" TEXT,
    "window" TEXT NOT NULL,
    "payload" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX "ReporterProfile_deviceKey_key" ON "ReporterProfile"("deviceKey");
CREATE UNIQUE INDEX "Incident_publicId_key" ON "Incident"("publicId");
CREATE INDEX "Incident_status_idx" ON "Incident"("status");
CREATE INDEX "Incident_zoneId_idx" ON "Incident"("zoneId");
CREATE INDEX "Incident_categoryId_idx" ON "Incident"("categoryId");
CREATE INDEX "Incident_createdAt_idx" ON "Incident"("createdAt");

PRAGMA foreign_keys=ON;
"""


def main():
    parser = argparse.ArgumentParser(description="Bootstrap local SQLite schema.")
    parser.add_argument("--reset", action="store_true", help="Recreate the SQLite file.")
    args = parser.parse_args()

    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    if args.reset and DB_PATH.exists():
      DB_PATH.unlink()

    with sqlite3.connect(DB_PATH) as connection:
        connection.executescript(SCHEMA_SQL)
        connection.commit()

    print(f"SQLite schema ready at {DB_PATH}")


if __name__ == "__main__":
    main()
