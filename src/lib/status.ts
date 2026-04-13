export const INCIDENT_STATUSES = [
  {
    value: "RECIBIDO",
    label: "Recibido",
    description: "El reporte fue recibido por la plataforma.",
  },
  {
    value: "VALIDANDO",
    label: "Validando",
    description: "Un operador revisa si el reporte es claro y accionable.",
  },
  {
    value: "EN_CURSO",
    label: "En curso",
    description: "El caso fue derivado para intervención.",
  },
  {
    value: "RESUELTO",
    label: "Resuelto",
    description: "La incidencia fue atendida o mitigada.",
  },
  {
    value: "CERRADO_SIN_ACCION",
    label: "Cerrado sin acción",
    description: "El caso no requiere intervención adicional.",
  },
  {
    value: "DUPLICADO",
    label: "Duplicado",
    description: "El caso coincide con otro reporte existente.",
  },
  {
    value: "RECHAZADO",
    label: "Rechazado",
    description: "El reporte no pudo validarse con información suficiente.",
  },
] as const;

export type IncidentStatus = (typeof INCIDENT_STATUSES)[number]["value"];

export const STATUS_FLOW: IncidentStatus[] = [
  "RECIBIDO",
  "VALIDANDO",
  "EN_CURSO",
  "RESUELTO",
];

export function getStatusLabel(status: string) {
  return (
    INCIDENT_STATUSES.find((item) => item.value === status)?.label ?? status
  );
}

export function getStatusDescription(status: string) {
  return (
    INCIDENT_STATUSES.find((item) => item.value === status)?.description ??
    "Estado operativo del caso."
  );
}

export function getStatusTone(status: string) {
  switch (status) {
    case "RECIBIDO":
      return "bg-[#1A2230] text-[#D7E6FF] ring-[#D7E6FF]/30";
    case "VALIDANDO":
      return "bg-[#FFF0D7] text-[#8A5A11] ring-[#F0CC8C]";
    case "EN_CURSO":
      return "bg-[#E8E3FF] text-[#5A42C2] ring-[#D9D1FF]";
    case "RESUELTO":
      return "bg-[#E2F6E7] text-[#1F6A37] ring-[#B8E8C5]";
    case "CERRADO_SIN_ACCION":
      return "bg-[#ECECF2] text-[#52525B] ring-[#D8D9E2]";
    case "DUPLICADO":
      return "bg-[#EEE9FF] text-[#5C41D1] ring-[#D9D1FF]";
    case "RECHAZADO":
      return "bg-[#FFE2E4] text-[#8F1016] ring-[#F3B0B2]";
    default:
      return "bg-[#ECECF2] text-[#52525B] ring-[#D8D9E2]";
  }
}
