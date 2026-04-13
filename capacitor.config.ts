import "dotenv/config";
import type { CapacitorConfig } from "@capacitor/cli";

const serverUrl =
  process.env.CAPACITOR_SERVER_URL?.trim() ||
  process.env.NEXT_PUBLIC_APP_URL?.trim();

const config: CapacitorConfig = {
  appId: process.env.CAPACITOR_APP_ID?.trim() || "com.guardianurbano.app",
  appName: process.env.CAPACITOR_APP_NAME?.trim() || "Guardian Urbano",
  webDir: "capacitor-web",
  server: serverUrl
    ? {
        url: serverUrl,
        cleartext: serverUrl.startsWith("http://"),
      }
    : undefined,
  android: {
    allowMixedContent: !!serverUrl && serverUrl.startsWith("http://"),
  },
};

export default config;
