import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Centro de Incidentes | Guardian Urbano",
  description: "Consola operativa interna para seguimiento de incidentes.",
  icons: {
    icon: "/logo-guardian-ADMIN.png",
    shortcut: "/logo-guardian-ADMIN.png",
    apple: "/logo-guardian-ADMIN.png",
  },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
