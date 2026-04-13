import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  ClipboardList,
  Home,
  Map,
  ShieldCheck,
  Siren,
} from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  mobile?: boolean;
};

export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Inicio", icon: Home, mobile: true },
  { href: "/mapa", label: "Mapa", icon: Map, mobile: true },
  { href: "/reportar", label: "Reportar", icon: Siren, mobile: true },
  { href: "/indicadores", label: "IRZ", icon: BarChart3, mobile: true },
  { href: "/mis-reportes", label: "Reportes", icon: ClipboardList, mobile: true },
  { href: "/admin", label: "Admin", icon: ShieldCheck, mobile: false },
];
