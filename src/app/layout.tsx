import type { Metadata } from "next";
import { AppShell } from "@/components/app-shell";
import { getPublicAppUrl } from "@/lib/app-url";
import "./globals.css";

const publicAppUrl = getPublicAppUrl();

export const metadata: Metadata = {
  title: "Guardian Urbano",
  description: "Reporta incidentes urbanos en segundos.",
  metadataBase: publicAppUrl ? new URL(publicAppUrl) : undefined,
  icons: {
    icon: "/logo-guardian.png",
    shortcut: "/logo-guardian.png",
    apple: "/logo-guardian.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es-AR" className="dark">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
