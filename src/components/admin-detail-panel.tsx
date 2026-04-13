"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  Clock3,
  Eye,
  ImagePlus,
  MapPinned,
  Save,
  ShieldAlert,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { AdminSeverityBadge } from "@/components/admin-severity-badge";
import { AdminStatusBadge } from "@/components/admin-status-badge";
import {
  AdminEmptyState,
  AdminNotice,
  FactBlock,
  type NoticeTone,
} from "@/components/admin-panel-primitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CATEGORY_GROUPS, getCategoryById } from "@/lib/catalog";
import { getStatusDescription, INCIDENT_STATUSES } from "@/lib/status";
import { formatDate } from "@/lib/utils";
import type { ApiIncident, ApiZone } from "@/types/domain";

type AdminDetailPanelProps = {
  incident: ApiIncident | null;
  zones: ApiZone[];
  onUpdated: (incident: ApiIncident) => void;
  onDeleted: (incidentId: string) => void;
};

type FormState = {
  categoryGroup: string;
  categoryId: string;
  severity: string;
  comment: string;
  zoneId: string;
  lat: string;
  lng: string;
  status: string;
  isSensitive: boolean;
  isDuplicate: boolean;
  isValidated: boolean;
  isRejected: boolean;
  note: string;
  attachmentUrl: string;
  attachmentName: string;
  attachmentMimeType: string;
  attachmentSizeBytes: string;
};

export function AdminDetailPanel({
  incident,
  zones,
  onUpdated,
  onDeleted,
}: AdminDetailPanelProps) {
  const router = useRouter();
  const [form, setForm] = useState<FormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [messageTone, setMessageTone] = useState<NoticeTone>("info");
  const lastIncidentId = useRef<string | null>(null);

  useEffect(() => {
    if (!incident) {
      lastIncidentId.current = null;
      setForm(null);
      setMessage(null);
      setMessageTone("info");
      return;
    }

    if (lastIncidentId.current !== incident.id) {
      lastIncidentId.current = incident.id;
      setForm(createFormState(incident));
      setMessage(null);
      setMessageTone("info");
    }
  }, [incident]);

  const categoriesForGroup = useMemo(() => {
    if (!form) return CATEGORY_GROUPS[0]?.items ?? [];
    return (
      CATEGORY_GROUPS.find((group) => group.group === form.categoryGroup)?.items ??
      CATEGORY_GROUPS[0]?.items ??
      []
    );
  }, [form]);

  if (!incident || !form) {
    return (
      <section className="admin-panel-elevated p-5 md:p-6">
        <AdminEmptyState
          title="Seleccioná un incidente"
          description="El detalle operativo, las acciones internas y la trazabilidad aparecen en este panel."
        />
      </section>
    );
  }

  const selectedCategory = getCategoryById(form.categoryId) ?? incident.category;
  const previewUrl = form.attachmentUrl;

  function updateForm<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => (current ? { ...current, [key]: value } : current));
  }

  function handleCategoryGroupChange(group: string) {
    const nextGroup = CATEGORY_GROUPS.find((item) => item.group === group);
    const nextCategory = nextGroup?.items[0];

    setForm((current) => {
      if (!current) return current;
      return {
        ...current,
        categoryGroup: group,
        categoryId: nextCategory?.id ?? current.categoryId,
        severity: String(nextCategory?.severity ?? current.severity),
        isSensitive: nextCategory?.isSensitive ?? current.isSensitive,
      };
    });
  }

  function handleCategoryChange(categoryId: string) {
    const nextCategory = getCategoryById(categoryId);

    setForm((current) => {
      if (!current) return current;
      return {
        ...current,
        categoryGroup: nextCategory?.group ?? current.categoryGroup,
        categoryId,
        severity: String(nextCategory?.severity ?? current.severity),
        isSensitive: nextCategory?.isSensitive ?? current.isSensitive,
      };
    });
  }

  async function handleAttachmentUpload(file: File | null) {
    if (!file) return;

    setUploading(true);
    setMessage(null);

    try {
      const formData = new FormData();
      formData.set("file", file);

      const response = await fetch("/api/uploads", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const error = (await response.json().catch(() => null)) as {
          message?: string;
        } | null;
        throw new Error(error?.message ?? "No se pudo subir el adjunto.");
      }

      const data = (await response.json()) as {
        url: string;
        originalFileName?: string;
        mimeType?: string;
        sizeBytes?: number;
      };

      setForm((current) =>
        current
          ? {
              ...current,
              attachmentUrl: data.url,
              attachmentName: data.originalFileName ?? file.name,
              attachmentMimeType: data.mimeType ?? file.type,
              attachmentSizeBytes: data.sizeBytes ? String(data.sizeBytes) : "",
            }
          : current,
      );
      setMessage("Adjunto listo. Guardá cambios para persistirlo en el reporte.");
      setMessageTone("info");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "No se pudo subir el adjunto.");
      setMessageTone("error");
    } finally {
      setUploading(false);
    }
  }

  async function handleSave() {
    if (!form || !incident) return;
    const activeIncident = incident;

    const severity = Number(form.severity);
    const lat = Number(form.lat);
    const lng = Number(form.lng);

    if (!form.categoryId || !form.zoneId || form.comment.trim().length < 6) {
      setMessage("Completá categoría, zona y una descripción válida para guardar.");
      setMessageTone("error");
      return;
    }

    if (!Number.isFinite(severity) || severity < 1 || severity > 10) {
      setMessage("La gravedad debe estar entre 1 y 10.");
      setMessageTone("error");
      return;
    }

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      setMessage("La ubicación aproximada debe tener coordenadas válidas.");
      setMessageTone("error");
      return;
    }

    setSaving(true);
    setMessage(null);

    try {
      const payload = {
        categoryId: form.categoryId,
        severity,
        comment: form.comment.trim(),
        zoneId: form.zoneId,
        lat,
        lng,
        status: form.status,
        isSensitive: form.isSensitive,
        isDuplicate: form.isDuplicate,
        isValidated: form.isValidated,
        isRejected: form.isRejected,
        note: form.note.trim() || undefined,
        attachmentUrl: form.attachmentUrl.trim() || null,
        attachmentName: form.attachmentName.trim() || null,
        attachmentMimeType: form.attachmentMimeType.trim() || null,
        attachmentSizeBytes: form.attachmentSizeBytes
          ? Number(form.attachmentSizeBytes)
          : null,
      };

      const response = await fetch(`/api/incidents/${activeIncident.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (response.status === 401) {
        router.refresh();
        return;
      }

      if (!response.ok) {
        const error = (await response.json().catch(() => null)) as {
          message?: string;
        } | null;
        throw new Error(error?.message ?? "No se pudo actualizar el reporte.");
      }

      const data = (await response.json()) as { incident: ApiIncident };
      onUpdated(data.incident);
      setForm(createFormState(data.incident));
      setMessage("Reporte actualizado correctamente.");
      setMessageTone("success");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "No se pudo actualizar el reporte.",
      );
      setMessageTone("error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!incident) return;
    const activeIncident = incident;

    const shouldDelete = window.confirm(
      "¿Querés eliminar este reporte? Esta acción no se puede deshacer.",
    );

    if (!shouldDelete) return;

    setSaving(true);
    setMessage(null);

    try {
      const response = await fetch(`/api/incidents/${activeIncident.id}`, {
        method: "DELETE",
      });

      if (response.status === 401) {
        router.refresh();
        return;
      }

      if (!response.ok) {
        const error = (await response.json().catch(() => null)) as {
          message?: string;
        } | null;
        throw new Error(error?.message ?? "No se pudo eliminar el reporte.");
      }

      onDeleted(activeIncident.id);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "No se pudo eliminar el reporte.",
      );
      setMessageTone("error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="admin-panel-elevated p-5 md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="admin-kicker">Detalle operativo</p>
          <h3 className="mt-2 text-2xl font-semibold text-[#F5F7FA]">
            {selectedCategory.name}
          </h3>
          <p className="mt-2 text-sm text-[#9CA3AF]">
            {incident.publicId} · {incident.zone.name} · {incident.publicLocationNote}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <AdminStatusBadge status={form.status} />
          <AdminSeverityBadge severity={Number(form.severity)} />
        </div>
      </div>

      {message ? (
        <AdminNotice className="mt-5" message={message} tone={messageTone} />
      ) : null}

      <div className="mt-5 space-y-5">
        <div className="admin-panel-muted p-4">
          <p className="admin-kicker">Resumen del caso</p>
          <p className="mt-3 text-sm leading-6 text-[#E5E7EB]">{incident.comment}</p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <FactBlock label="Ubicacion publica">
              {incident.lat.toFixed(4)}, {incident.lng.toFixed(4)}
            </FactBlock>
            <FactBlock label="Ubicacion operativa">
              {incident.privateLat && incident.privateLng
                ? `${incident.privateLat.toFixed(5)}, ${incident.privateLng.toFixed(5)}`
                : "No disponible"}
            </FactBlock>
            <FactBlock label="Confianza">
              {Math.round(incident.confidenceScore * 100)}%
            </FactBlock>
            <FactBlock label="Adjuntos">{incident.attachmentCount}</FactBlock>
          </div>

          {previewUrl ? (
            <div className="mt-4 overflow-hidden rounded-[22px] border border-white/[0.08] bg-[#111214]">
              <Image
                src={previewUrl}
                alt={`Adjunto de ${incident.publicId}`}
                width={1200}
                height={900}
                className="h-48 w-full object-cover"
                unoptimized
              />
            </div>
          ) : null}
        </div>

        <div className="admin-panel-muted p-4">
          <div className="flex items-center gap-2">
            <Eye className="h-4 w-4 text-[#9CA3AF]" />
            <p className="admin-kicker">Edicion del reporte</p>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <div className="space-y-2">
              <Label className="text-sm font-medium text-[#D1D5DB]">
                Grupo de categoria
              </Label>
              <Select
                value={form.categoryGroup}
                onChange={(event) => handleCategoryGroupChange(event.target.value)}
                className="admin-field"
              >
                {CATEGORY_GROUPS.map((group) => (
                  <option key={group.group} value={group.group}>
                    {group.group}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-[#D1D5DB]">Subcategoria</Label>
              <Select
                value={form.categoryId}
                onChange={(event) => handleCategoryChange(event.target.value)}
                className="admin-field"
              >
                {categoriesForGroup.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-[#D1D5DB]">Gravedad</Label>
              <Input
                type="number"
                min={1}
                max={10}
                value={form.severity}
                onChange={(event) => updateForm("severity", event.target.value)}
                className="admin-field"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-[#D1D5DB]">Estado</Label>
              <Select
                value={form.status}
                onChange={(event) => updateForm("status", event.target.value)}
                className="admin-field"
              >
                {INCIDENT_STATUSES.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-[#D1D5DB]">Barrio / zona</Label>
              <Select
                value={form.zoneId}
                onChange={(event) => updateForm("zoneId", event.target.value)}
                className="admin-field"
              >
                {zones.map((zone) => (
                  <option key={zone.id} value={zone.id}>
                    {zone.name}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-[#D1D5DB]">
                Referencia del adjunto
              </Label>
              <Input
                value={form.attachmentName}
                onChange={(event) => updateForm("attachmentName", event.target.value)}
                className="admin-field"
                placeholder="Nombre visible del adjunto"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-[#D1D5DB]">
                Latitud aproximada
              </Label>
              <Input
                type="number"
                step="0.00001"
                value={form.lat}
                onChange={(event) => updateForm("lat", event.target.value)}
                className="admin-field"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-[#D1D5DB]">
                Longitud aproximada
              </Label>
              <Input
                type="number"
                step="0.00001"
                value={form.lng}
                onChange={(event) => updateForm("lng", event.target.value)}
                className="admin-field"
              />
            </div>
          </div>

          <div className="mt-4 space-y-2">
            <Label className="text-sm font-medium text-[#D1D5DB]">Descripcion</Label>
            <Textarea
              value={form.comment}
              onChange={(event) => updateForm("comment", event.target.value)}
              className="admin-field min-h-[140px]"
              placeholder="Resumen operativo del caso"
            />
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div className="space-y-2">
              <Label className="text-sm font-medium text-[#D1D5DB]">URL del adjunto</Label>
              <Input
                value={form.attachmentUrl}
                onChange={(event) => updateForm("attachmentUrl", event.target.value)}
                className="admin-field"
                placeholder="/uploads/archivo.jpg o URL externa"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-[#D1D5DB]">Tipo MIME</Label>
              <Input
                value={form.attachmentMimeType}
                onChange={(event) => updateForm("attachmentMimeType", event.target.value)}
                className="admin-field"
                placeholder="image/jpeg"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-3 rounded-[22px] border border-white/[0.08] bg-[#111214] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#F5F7FA]">Adjunto del reporte</p>
                <p className="mt-1 text-sm text-[#9CA3AF]">
                  Subí una nueva imagen o ajustá la referencia manualmente.
                </p>
              </div>
              <Label
                htmlFor="admin-attachment-upload"
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/[0.08] bg-[#16181C] px-4 py-2 text-sm font-medium text-[#F5F7FA] transition hover:bg-[#1D2127]"
              >
                <UploadCloud className="h-4 w-4" />
                {uploading ? "Subiendo..." : "Reemplazar imagen"}
              </Label>
            </div>

            <input
              id="admin-attachment-upload"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => void handleAttachmentUpload(event.target.files?.[0] ?? null)}
            />

            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_180px]">
              <Input
                value={form.attachmentSizeBytes}
                onChange={(event) => updateForm("attachmentSizeBytes", event.target.value)}
                className="admin-field"
                placeholder="Tamano en bytes"
              />
              <Button
                type="button"
                variant="ghost"
                className="admin-btn-ghost"
                onClick={() =>
                  setForm((current) =>
                    current
                      ? {
                          ...current,
                          attachmentUrl: "",
                          attachmentName: "",
                          attachmentMimeType: "",
                          attachmentSizeBytes: "",
                        }
                      : current,
                  )
                }
              >
                <ImagePlus className="h-4 w-4" />
                Quitar adjunto
              </Button>
            </div>
          </div>

          <div className="mt-4 grid gap-3 rounded-[22px] border border-white/[0.08] bg-[#111214] p-4 sm:grid-cols-2">
            <ToggleField
              label="Incidente sensible"
              checked={form.isSensitive}
              onChange={(checked) => updateForm("isSensitive", checked)}
            />
            <ToggleField
              label="Marcado como duplicado"
              checked={form.isDuplicate}
              onChange={(checked) => updateForm("isDuplicate", checked)}
            />
            <ToggleField
              label="Reporte validado"
              checked={form.isValidated}
              onChange={(checked) => updateForm("isValidated", checked)}
            />
            <ToggleField
              label="Reporte rechazado"
              checked={form.isRejected}
              onChange={(checked) => updateForm("isRejected", checked)}
            />
          </div>

          <div className="mt-4 space-y-2">
            <Label className="text-sm font-medium text-[#D1D5DB]">Nota interna</Label>
            <Textarea
              value={form.note}
              onChange={(event) => updateForm("note", event.target.value)}
              className="admin-field min-h-[124px]"
              placeholder="Ej: derivado a cuadrilla norte, revisar duplicado con otro caso cercano."
            />
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Button
              variant="ghost"
              className="admin-btn-primary w-full min-w-0"
              disabled={saving || uploading}
              onClick={() => void handleSave()}
            >
              <Save className="h-4 w-4" />
              {saving ? "Guardando..." : "Guardar cambios"}
            </Button>
            <Button
              variant="ghost"
              className="admin-btn-secondary w-full min-w-0"
              disabled={saving || uploading}
              onClick={() =>
                setForm((current) =>
                  current
                    ? {
                        ...current,
                        status: "VALIDANDO",
                        isValidated: true,
                        note: current.note || "Validado por operador demo.",
                      }
                    : current,
                )
              }
            >
              <CheckCircle2 className="h-4 w-4" />
              Preparar validacion
            </Button>
            <Button
              variant="ghost"
              className="admin-btn-danger w-full min-w-0"
              disabled={saving || uploading}
              onClick={() =>
                setForm((current) =>
                  current
                    ? {
                        ...current,
                        status: "RECHAZADO",
                        isRejected: true,
                      }
                    : current,
                )
              }
            >
              <ShieldAlert className="h-4 w-4" />
              Marcar rechazado
            </Button>
            <Button
              variant="ghost"
              className="admin-btn-danger w-full min-w-0"
              disabled={saving || uploading}
              onClick={() => void handleDelete()}
            >
              <Trash2 className="h-4 w-4" />
              Eliminar reporte
            </Button>
          </div>
        </div>

        {incident.adminNotes && incident.adminNotes.length > 0 ? (
          <div className="admin-panel-muted p-4">
            <p className="admin-kicker">Notas internas</p>
            <div className="mt-4 space-y-3">
              {incident.adminNotes.map((adminNote) => (
                <div
                  key={adminNote.id}
                  className="rounded-[20px] border border-white/[0.08] bg-[#16181C] p-4"
                >
                  <p className="text-sm leading-6 text-[#E5E7EB]">{adminNote.body}</p>
                  <p className="mt-2 text-xs uppercase tracking-[0.14em] text-[#6B7280]">
                    {adminNote.author} · {formatDate(adminNote.createdAt)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        <div className="admin-panel-muted p-4">
          <div className="flex items-center gap-2">
            <MapPinned className="h-4 w-4 text-[#9CA3AF]" />
            <p className="admin-kicker">Estado y criterio operativo</p>
          </div>
          <p className="mt-3 text-sm leading-6 text-[#9CA3AF]">
            {getStatusDescription(form.status)}
          </p>
        </div>

        <div className="admin-panel-muted p-4">
          <div className="flex items-center gap-2">
            <Clock3 className="h-4 w-4 text-[#9CA3AF]" />
            <p className="admin-kicker">Trazabilidad</p>
          </div>

          <div className="mt-4 space-y-3">
            {incident.history.map((entry) => (
              <div key={entry.id} className="flex gap-3">
                <div className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-[#3B82F6]" />
                <div className="min-w-0 flex-1 rounded-[20px] border border-white/[0.08] bg-[#16181C] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#F5F7FA]">
                      {entry.fromStatus ? `${entry.fromStatus} -> ` : ""}
                      {entry.toStatus}
                    </p>
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#6B7280]">
                      {formatDate(entry.createdAt)}
                    </p>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-[#9CA3AF]">
                    {entry.note ?? getStatusDescription(entry.toStatus)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function createFormState(incident: ApiIncident): FormState {
  const category = getCategoryById(incident.categoryId) ?? incident.category;
  const attachment = incident.attachments?.[0];

  return {
    categoryGroup: category.group,
    categoryId: category.id,
    severity: String(incident.severity),
    comment: incident.comment,
    zoneId: incident.zone.id,
    lat: String(incident.privateLat ?? incident.lat),
    lng: String(incident.privateLng ?? incident.lng),
    status: incident.status,
    isSensitive: incident.isSensitive,
    isDuplicate: incident.isDuplicate,
    isValidated: incident.isValidated,
    isRejected: incident.isRejected,
    note: "",
    attachmentUrl: attachment?.url ?? incident.attachmentPreviewUrl ?? "",
    attachmentName: attachment?.fileName ?? "",
    attachmentMimeType: attachment?.mimeType ?? "",
    attachmentSizeBytes: attachment?.sizeBytes ? String(attachment.sizeBytes) : "",
  };
}

function ToggleField({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-3 rounded-[18px] border border-white/[0.08] bg-[#16181C] px-3 py-3 text-sm text-[#D1D5DB]">
      <span>{label}</span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="h-4 w-4 rounded border-white/[0.16] bg-[#0A0A0B] text-[#3B82F6] accent-[#3B82F6]"
      />
    </label>
  );
}
