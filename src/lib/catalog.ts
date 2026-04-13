export type IncidentCategory = {
  id: string;
  group: string;
  name: string;
  severity: number;
  isCritical?: boolean;
  isSensitive?: boolean;
};

export type IncidentCategoryGroup = {
  group: string;
  description: string;
  tone: "rose" | "amber" | "cyan" | "emerald" | "sky" | "slate";
  items: IncidentCategory[];
};

export const CATEGORY_GROUPS: IncidentCategoryGroup[] = [
  {
    group: "Seguridad",
    description: "Riesgos para personas o bienes que requieren validación.",
    tone: "rose",
    items: [
      { id: "seguridad-asalto", group: "Seguridad", name: "Asalto", severity: 9, isSensitive: true },
      { id: "seguridad-intrusion", group: "Seguridad", name: "Intrusión", severity: 7, isSensitive: true },
      { id: "seguridad-arrebato", group: "Seguridad", name: "Arrebato", severity: 7, isSensitive: true },
      { id: "seguridad-robo-cables", group: "Seguridad", name: "Robo de cables", severity: 6, isSensitive: true },
      { id: "seguridad-acoso", group: "Seguridad", name: "Acoso", severity: 6, isSensitive: true },
      { id: "seguridad-danio-propiedad", group: "Seguridad", name: "Daño a propiedad", severity: 5 },
      { id: "seguridad-vandalismo", group: "Seguridad", name: "Vandalismo", severity: 4 },
    ],
  },
  {
    group: "Tránsito",
    description: "Eventos viales, señalización y obstrucciones urbanas.",
    tone: "amber",
    items: [
      { id: "transito-choque-heridos", group: "Tránsito", name: "Choque con heridos", severity: 9, isCritical: true, isSensitive: true },
      { id: "transito-conduccion-temeraria", group: "Tránsito", name: "Conducción temeraria", severity: 6 },
      { id: "transito-choque-sin-heridos", group: "Tránsito", name: "Choque sin heridos", severity: 5 },
      { id: "transito-semaforo-fuera-servicio", group: "Tránsito", name: "Semáforo fuera de servicio", severity: 7 },
      { id: "transito-senializacion-daniada", group: "Tránsito", name: "Señalización dañada", severity: 4 },
      { id: "transito-estacionamiento-rampa", group: "Tránsito", name: "Estacionamiento en rampa", severity: 4 },
    ],
  },
  {
    group: "Infraestructura",
    description: "Daños o fallas que afectan servicios y circulación.",
    tone: "cyan",
    items: [
      { id: "infra-fuga-gas", group: "Infraestructura", name: "Fuga de gas", severity: 10, isCritical: true, isSensitive: true },
      { id: "infra-poste-cable-caido", group: "Infraestructura", name: "Poste/cable caído", severity: 8 },
      { id: "infra-alcantarilla-faltante", group: "Infraestructura", name: "Alcantarilla faltante", severity: 8 },
      { id: "infra-bache", group: "Infraestructura", name: "Bache", severity: 6 },
      { id: "infra-obra-sin-senializar", group: "Infraestructura", name: "Obra sin señalizar", severity: 6 },
      { id: "infra-vereda-peligrosa", group: "Infraestructura", name: "Vereda peligrosa", severity: 5 },
      { id: "infra-corte-luz", group: "Infraestructura", name: "Corte de luz", severity: 4 },
      { id: "infra-perdida-agua", group: "Infraestructura", name: "Pérdida de agua", severity: 3 },
      { id: "infra-luminaria-apagada", group: "Infraestructura", name: "Luminaria apagada", severity: 3 },
    ],
  },
  {
    group: "Higiene",
    description: "Condiciones sanitarias, residuos y riesgos ambientales.",
    tone: "emerald",
    items: [
      { id: "higiene-basural", group: "Higiene", name: "Basural", severity: 6 },
      { id: "higiene-quema", group: "Higiene", name: "Quema", severity: 6 },
      { id: "higiene-basura-acumulada", group: "Higiene", name: "Basura acumulada", severity: 4 },
      { id: "higiene-aguas-servidas", group: "Higiene", name: "Aguas servidas", severity: 4 },
      { id: "higiene-animal-muerto", group: "Higiene", name: "Animal muerto", severity: 4 },
      { id: "higiene-plagas", group: "Higiene", name: "Plagas", severity: 3 },
      { id: "higiene-basura-leve", group: "Higiene", name: "Basura leve", severity: 2 },
    ],
  },
  {
    group: "Social / Salud / Animales",
    description: "Situaciones de asistencia social, salud o animales.",
    tone: "sky",
    items: [
      { id: "social-persona-herida", group: "Social / Salud / Animales", name: "Persona herida", severity: 9, isCritical: true, isSensitive: true },
      { id: "social-persona-descompensada", group: "Social / Salud / Animales", name: "Persona descompensada", severity: 8, isSensitive: true },
      { id: "social-persona-calle", group: "Social / Salud / Animales", name: "Persona en calle", severity: 5, isSensitive: true },
      { id: "social-animal-agresivo", group: "Social / Salud / Animales", name: "Animal agresivo", severity: 4 },
      { id: "social-animal-herido-perdido", group: "Social / Salud / Animales", name: "Animal herido/perdido", severity: 3 },
    ],
  },
  {
    group: "Otros",
    description: "Casos urbanos no contemplados en el catalogo principal.",
    tone: "slate",
    items: [
      { id: "otros-situacion-no-contemplada", group: "Otros", name: "Situacion no contemplada", severity: 5 },
      { id: "otros-ruido-molesto", group: "Otros", name: "Ruido molesto", severity: 4 },
      { id: "otros-objeto-sospechoso", group: "Otros", name: "Objeto sospechoso", severity: 7, isSensitive: true },
      { id: "otros-alumbrado-irregular", group: "Otros", name: "Alumbrado irregular", severity: 4 },
      { id: "otros-reclamo-general", group: "Otros", name: "Reclamo general", severity: 4 },
      { id: "otros-otro-incidente-urbano", group: "Otros", name: "Otro incidente urbano", severity: 5 },
    ],
  },
];

export const INCIDENT_CATEGORIES = CATEGORY_GROUPS.flatMap((group) => group.items);

export function getCategoryById(categoryId: string) {
  return INCIDENT_CATEGORIES.find((category) => category.id === categoryId);
}

export function getSeverityTone(severity: number) {
  if (severity >= 9) return "bg-[#FFE2E4] text-[#8F1016] ring-[#F3B0B2]";
  if (severity >= 7) return "bg-[#FFF0D7] text-[#8A5A11] ring-[#F0CC8C]";
  if (severity >= 5) return "bg-[#FDEBCB] text-[#8A5A11] ring-[#E8C889]";
  if (severity >= 3) return "bg-[#E8EEF8] text-[#36598A] ring-[#CFD9EA]";
  return "bg-[#E2F6E7] text-[#1F6A37] ring-[#B8E8C5]";
}

export function getSeverityLabel(severity: number) {
  if (severity >= 9) return "Crítica";
  if (severity >= 7) return "Alta";
  if (severity >= 5) return "Media";
  if (severity >= 3) return "Baja";
  return "Leve";
}
