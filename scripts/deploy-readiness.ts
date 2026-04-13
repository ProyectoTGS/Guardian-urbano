import "dotenv/config";

function printStatus(label: string, status: "ok" | "warn", detail: string) {
  const prefix = status === "ok" ? "[OK]" : "[WARN]";
  console.log(`${prefix} ${label}: ${detail}`);
}

function main() {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  const capacitorUrl = process.env.CAPACITOR_SERVER_URL?.trim();
  const databaseUrl = process.env.DATABASE_URL?.trim();
  const uploadsDir = process.env.UPLOADS_STORAGE_DIR?.trim();
  const adminPassword = process.env.ADMIN_PASSWORD?.trim();

  printStatus(
    "URL publica web",
    appUrl ? "ok" : "warn",
    appUrl
      ? `Configurada en ${appUrl}`
      : "Falta NEXT_PUBLIC_APP_URL para generar metadata y documentar el deploy.",
  );

  printStatus(
    "URL publica para Capacitor",
    capacitorUrl ? "ok" : "warn",
    capacitorUrl
      ? `Capacitor cargara ${capacitorUrl}`
      : "Falta CAPACITOR_SERVER_URL. El contenedor Android no sabra a que URL publica conectarse.",
  );

  printStatus(
    "Base de datos",
    databaseUrl?.startsWith("file:") ? "warn" : "ok",
    databaseUrl
      ? databaseUrl.startsWith("file:")
        ? `Se mantiene SQLite (${databaseUrl}). Para internet se necesita un host con disco persistente o migrar a Postgres despues.`
        : `Configurada en ${databaseUrl}`
      : "Falta DATABASE_URL.",
  );

  printStatus(
    "Uploads",
    uploadsDir ? "ok" : "warn",
    uploadsDir
      ? `Los adjuntos se guardaran en ${uploadsDir}`
      : "Sin UPLOADS_STORAGE_DIR se usa public/uploads del proyecto. Para produccion conviene un directorio persistente.",
  );

  printStatus(
    "Password admin",
    adminPassword && adminPassword !== "ADMIN DEMO" ? "ok" : "warn",
    adminPassword
      ? adminPassword === "ADMIN DEMO"
        ? "Sigue la clave demo por defecto. Cambiala antes de exponer /admin."
        : "Configurada y distinta de la demo."
      : "Falta ADMIN_PASSWORD.",
  );

  if (appUrl && capacitorUrl && appUrl !== capacitorUrl) {
    printStatus(
      "Consistencia web/mobile",
      "warn",
      "NEXT_PUBLIC_APP_URL y CAPACITOR_SERVER_URL no coinciden. Puede ser correcto, pero revisalo.",
    );
  }
}

main();
