"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Camera,
  ImagePlus,
  Lock,
  MapPin,
  Save,
  SendHorizontal,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { type ChangeEvent, useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { EmergencyDialog } from "@/components/emergency-dialog";
import { PrimaryButton } from "@/components/primary-button";
import { ReportCategoryPicker } from "@/components/report-category-picker";
import { CityMap } from "@/components/map/city-map";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CATEGORY_GROUPS, getCategoryById } from "@/lib/catalog";
import { CITY_CENTER } from "@/lib/demo-zones";
import { generateId } from "@/lib/generate-id";
import { CONVIVENCIA_ERROR_MESSAGE } from "@/lib/moderation";
import { isSupportedImageMimeType, MAX_IMAGE_UPLOAD_BYTES } from "@/lib/upload-config";
import { formatNumber } from "@/lib/utils";
import { createIncidentSchema } from "@/lib/validation";
import { useReportStore } from "@/store/report-store";
import type { ApiIncident, ReportPayload } from "@/types/domain";

type MetricsResponse = {
  metrics: {
    totalIncidents: number;
    averageIrz: number;
    zoneMetrics: Array<{
      zoneId: string;
      zoneName: string;
      ratePer1000: number;
      ratePerKm2: number;
    }>;
  };
};

type FeedbackState =
  | {
      tone: "error" | "success" | "info";
      text: string;
    }
  | null;

const DEFAULT_CATEGORY_ID = CATEGORY_GROUPS[0]?.items[0]?.id ?? "seguridad-asalto";
const DEFAULT_GROUP = CATEGORY_GROUPS[0]?.group ?? "Seguridad";
const REPORT_SUCCESS_MESSAGE = "Reporte enviado correctamente.";

function getSeverityCircleTone(severity: number) {
  if (severity >= 9) return "bg-[#D64545] text-white";
  if (severity >= 7) return "bg-[#F0D38A] text-[#5D420A]";
  if (severity >= 5) return "bg-[#F0A54D] text-white";
  return "bg-[#D7D8DE] text-[#4B5563]";
}

export function ReportWizard() {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const addReportId = useReportStore((state) => state.addReportId);
  const queueReport = useReportStore((state) => state.queueReport);
  const [selectedGroup, setSelectedGroup] = useState<string>(DEFAULT_GROUP);
  const [selectedPosition, setSelectedPosition] = useState({
    lat: CITY_CENTER.lat,
    lng: CITY_CENTER.lng,
  });
  const [showMap, setShowMap] = useState(false);
  const [emergencyOpen, setEmergencyOpen] = useState(false);
  const [criticalAcknowledged, setCriticalAcknowledged] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const [metrics, setMetrics] = useState<MetricsResponse | null>(null);
  const [selectedAttachmentFile, setSelectedAttachmentFile] = useState<File | null>(null);
  const [attachmentPreviewUrl, setAttachmentPreviewUrl] = useState<string | null>(null);
  const redirectTimeoutRef = useRef<number | null>(null);

  const form = useForm<ReportPayload>({
    resolver: zodResolver(createIncidentSchema),
    defaultValues: {
      categoryId: DEFAULT_CATEGORY_ID,
      comment: "",
      lat: CITY_CENTER.lat,
      lng: CITY_CENTER.lng,
      reporterKey: "",
      attachmentName: null,
      attachmentUrl: null,
      attachmentMimeType: null,
      attachmentSizeBytes: null,
      incidentAt: null,
    },
  });

  const categoryId = form.watch("categoryId");
  const attachmentName = form.watch("attachmentName");
  const selectedCategory = useMemo(
    () => (categoryId ? getCategoryById(categoryId) : undefined),
    [categoryId],
  );
  const severityPreview = selectedCategory?.severity ?? 6;
  useEffect(() => {
    const existing = localStorage.getItem("guardian-reporter-key");
    const key = existing ?? generateId("local");
    localStorage.setItem("guardian-reporter-key", key);
    form.setValue("reporterKey", key);

    const savedDraft = localStorage.getItem("guardian-report-draft");
    if (savedDraft) {
      try {
        const draft = JSON.parse(savedDraft) as Partial<ReportPayload>;
        if (draft.categoryId) form.setValue("categoryId", draft.categoryId);
        if (draft.comment) form.setValue("comment", draft.comment);
        if (typeof draft.lat === "number" && typeof draft.lng === "number") {
          setSelectedPosition({ lat: draft.lat, lng: draft.lng });
          form.setValue("lat", draft.lat);
          form.setValue("lng", draft.lng);
        }
        if (draft.attachmentName) form.setValue("attachmentName", draft.attachmentName);
        if (draft.attachmentUrl) {
          form.setValue("attachmentUrl", draft.attachmentUrl);
          setAttachmentPreviewUrl(draft.attachmentUrl);
        }
        if (draft.attachmentMimeType) {
          form.setValue("attachmentMimeType", draft.attachmentMimeType);
        }
        if (typeof draft.attachmentSizeBytes === "number") {
          form.setValue("attachmentSizeBytes", draft.attachmentSizeBytes);
        }
      } catch {
        localStorage.removeItem("guardian-report-draft");
      }
    }
  }, [form]);

  useEffect(() => {
    fetch("/api/metrics")
      .then((response) => response.json())
      .then(setMetrics)
      .catch(() => setMetrics(null));
  }, []);

  useEffect(() => {
    if (!selectedCategory) return;
    setSelectedGroup(selectedCategory.group);
  }, [selectedCategory]);

  useEffect(() => {
    return () => {
      if (redirectTimeoutRef.current) {
        window.clearTimeout(redirectTimeoutRef.current);
      }
      if (attachmentPreviewUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(attachmentPreviewUrl);
      }
    };
  }, [attachmentPreviewUrl]);

  const averageRatePer1000 = metrics?.metrics.zoneMetrics.length
    ? metrics.metrics.zoneMetrics.reduce((sum, zone) => sum + zone.ratePer1000, 0) /
      metrics.metrics.zoneMetrics.length
    : 2.4;

  const averageRatePerKm2 = metrics?.metrics.zoneMetrics.length
    ? metrics.metrics.zoneMetrics.reduce((sum, zone) => sum + zone.ratePerKm2, 0) /
      metrics.metrics.zoneMetrics.length
    : 8.1;

  function setPosition(position: { lat: number; lng: number }) {
    setSelectedPosition(position);
    form.setValue("lat", position.lat, { shouldValidate: true });
    form.setValue("lng", position.lng, { shouldValidate: true });
  }

  function selectCategory(nextCategoryId: string) {
    const category = getCategoryById(nextCategoryId);
    if (!category) return;
    form.setValue("categoryId", nextCategoryId, { shouldValidate: true });
    setSelectedGroup(category.group);
    setFeedback(null);
    if (category.isCritical && !criticalAcknowledged) {
      setEmergencyOpen(true);
    }
  }

  function selectGroup(groupName: string) {
    setSelectedGroup(groupName);
    const group = CATEGORY_GROUPS.find((item) => item.group === groupName);
    if (group?.items[0]) {
      selectCategory(group.items[0].id);
    }
  }

  function saveDraft() {
    const payload = form.getValues();
    localStorage.setItem("guardian-report-draft", JSON.stringify(payload));
    setFeedback({ tone: "info", text: "Borrador guardado en este dispositivo." });
  }

  function handleAttachmentChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      setSelectedAttachmentFile(null);
      setAttachmentPreviewUrl(null);
      form.setValue("attachmentName", null);
      form.setValue("attachmentUrl", null);
      form.setValue("attachmentMimeType", null);
      form.setValue("attachmentSizeBytes", null);
      return;
    }

    if (!isSupportedImageMimeType(file.type)) {
      setFeedback({ tone: "error", text: "Solo se permiten imagenes JPG, PNG, WEBP o GIF." });
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
      setFeedback({ tone: "error", text: "La imagen supera el limite de 5 MB para esta demo." });
      event.target.value = "";
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    const safeAttachmentName = file.name.slice(0, 120);
    setSelectedAttachmentFile(file);
    setAttachmentPreviewUrl(previewUrl);
    form.setValue("attachmentName", safeAttachmentName, { shouldValidate: true });
    form.setValue("attachmentUrl", null);
    form.setValue("attachmentMimeType", file.type);
    form.setValue("attachmentSizeBytes", file.size);
    setFeedback(null);
  }

  async function submitReport() {
    setFeedback(null);

    if (selectedCategory?.isCritical && !criticalAcknowledged) {
      setEmergencyOpen(true);
      return;
    }

    const valid = await form.trigger();
    if (!valid) {
      const commentError = form.getFieldState("comment").error?.message;
      setFeedback({
        tone: "error",
        text: commentError ?? "Completa categoria, comentario y ubicacion para enviar.",
      });
      return;
    }

    setSubmitting(true);
    let payload = form.getValues();

    try {
      if (selectedAttachmentFile && !payload.attachmentUrl) {
        let uploadResponse: Response;
        const uploadData = new FormData();
        uploadData.set("file", selectedAttachmentFile);

        try {
          uploadResponse = await fetch("/api/uploads", {
            method: "POST",
            body: uploadData,
          });
        } catch {
          setFeedback({
            tone: "error",
            text: "No pudimos subir la imagen adjunta. Proba de nuevo en unos segundos.",
          });
          setSubmitting(false);
          return;
        }

        if (!uploadResponse.ok) {
          const error = (await uploadResponse.json().catch(() => null)) as {
            message?: string;
          } | null;
          setFeedback({
            tone: "error",
            text: error?.message ?? "No pudimos subir la imagen adjunta.",
          });
          setSubmitting(false);
          return;
        }

        const uploaded = (await uploadResponse.json()) as {
          url: string;
          originalFileName: string;
          mimeType: string;
          sizeBytes: number;
        };

        payload = {
          ...payload,
          attachmentName: uploaded.originalFileName,
          attachmentUrl: uploaded.url,
          attachmentMimeType: uploaded.mimeType,
          attachmentSizeBytes: uploaded.sizeBytes,
        };

        form.setValue("attachmentName", uploaded.originalFileName);
        form.setValue("attachmentUrl", uploaded.url);
        form.setValue("attachmentMimeType", uploaded.mimeType);
        form.setValue("attachmentSizeBytes", uploaded.sizeBytes);
        setSelectedAttachmentFile(null);
        setAttachmentPreviewUrl(uploaded.url);
      }

      const response = await fetch("/api/incidents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const error = (await response.json().catch(() => null)) as {
          message?: string;
          reason?: string;
        } | null;
        if (response.status < 500) {
          setFeedback({
            tone: "error",
            text:
              error?.reason === "CONVIVENCIA_RULE_VIOLATION"
                ? CONVIVENCIA_ERROR_MESSAGE
                : (error?.message ?? "No pudimos enviar el reporte."),
          });
          setSubmitting(false);
          return;
        }
        throw new Error(error?.message ?? "No pudimos enviar el reporte.");
      }

      const data = (await response.json()) as { incident: ApiIncident };
      addReportId(data.incident.id);
      localStorage.removeItem("guardian-report-draft");
      setFeedback({ tone: "success", text: REPORT_SUCCESS_MESSAGE });
      redirectTimeoutRef.current = window.setTimeout(() => {
        router.push(`/mis-reportes?creado=${data.incident.publicId}`);
      }, 1100);
      return;
    } catch {
      queueReport(payload);
      localStorage.removeItem("guardian-report-draft");
      router.push(`/mis-reportes?pendiente=1${navigator.onLine ? "&demo=1" : ""}`);
      return;
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="app-page">
      <motion.div
        className="rounded-[34px] border border-black/6 bg-[#F8F8F8] p-5 text-[#1C1C1E] shadow-[0_26px_60px_rgba(0,0,0,0.22)]"
        initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
      >
        <h1 className="text-[28px] font-semibold leading-tight">Nuevo reporte</h1>
        <ReportCategoryPicker
          selectedGroup={selectedGroup}
          selectedCategoryId={categoryId}
          onSelectGroup={selectGroup}
          onSelectCategory={selectCategory}
        />

        <div className="mt-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-[19px] font-semibold">Gravedad 1-10</h2>
              <p className="text-sm text-[#6B6B74]">predefinido por categoria</p>
            </div>
            <span
              className={`inline-flex h-10 min-w-10 items-center justify-center rounded-full px-3 text-sm font-semibold ${getSeverityCircleTone(
                severityPreview,
              )}`}
            >
              {severityPreview}
            </span>
          </div>
          <div className="mt-3 flex items-center gap-3">
            <input
              aria-label="Gravedad visual"
              type="range"
              min={1}
              max={10}
              value={severityPreview}
              disabled
              className="report-slider"
              style={{
                background: `linear-gradient(90deg, #8F1016 0%, #B5141B ${
                  severityPreview * 10
                }%, #D4D4D8 ${severityPreview * 10}%, #D4D4D8 100%)`,
              }}
            />
            <Lock className="h-5 w-5 text-[#8B8B93]" />
          </div>
        </div>

        <div className="mt-6">
          <label
            htmlFor="attachment"
            className="flex min-h-[84px] cursor-pointer items-center gap-4 rounded-[24px] border border-black/4 bg-white px-4 py-4 shadow-[0_10px_24px_rgba(0,0,0,0.08)]"
          >
            <span className="relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-[16px] bg-[#F0F1F3] text-[#9A9AA3]">
              {attachmentPreviewUrl ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={attachmentPreviewUrl}
                    alt="Preview del adjunto"
                    className="h-full w-full object-cover"
                  />
                </>
              ) : attachmentName ? (
                <Camera className="h-7 w-7" />
              ) : (
                <ImagePlus className="h-7 w-7" />
              )}
            </span>
            <span className="flex flex-1 flex-col">
              <span className="text-xl text-[#5E5E67]">
                {attachmentName ? attachmentName : "Agregar foto"}
              </span>
              <span className="mt-1 text-sm text-[#8A8A94]">
                JPG, PNG, WEBP o GIF hasta 5 MB
              </span>
            </span>
          </label>
          <Input
            id="attachment"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={handleAttachmentChange}
          />
          <AnimatePresence>
            {attachmentPreviewUrl ? (
              <motion.div
                className="mt-3 overflow-hidden rounded-[24px] border border-black/6 bg-white shadow-[0_10px_24px_rgba(0,0,0,0.08)]"
                initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.98, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.98, y: -6 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.22 }}
              >
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={attachmentPreviewUrl}
                    alt="Vista previa del reporte"
                    className="h-44 w-full object-cover"
                  />
                </>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>

        <div className="mt-4">
          <Textarea
            placeholder={
              selectedGroup === "Otros"
                ? "Describe el incidente con el mayor detalle posible..."
                : "Conta que paso..."
            }
            className="min-h-[84px] rounded-[24px] border-black/4 px-4 py-4 text-xl placeholder:text-[#777780]"
            {...form.register("comment")}
          />
        </div>

        <AnimatePresence>
          {selectedGroup === "Otros" ? (
            <motion.div
              className="mt-3 rounded-[22px] border border-black/5 bg-[#F1F2F4] px-4 py-3 text-sm leading-6 text-[#5C5C65]"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
            >
              En &quot;Otros&quot; el comentario tiene mas peso. Sumemos contexto claro para facilitar la validacion operativa.
            </motion.div>
          ) : null}
        </AnimatePresence>

        <div className="mt-4 grid grid-cols-[1fr_auto] gap-3">
          <motion.button
            type="button"
            onClick={() => setShowMap((current) => !current)}
            className="flex items-center gap-3 rounded-[22px] border border-black/4 bg-white px-4 py-4 text-left shadow-[0_10px_24px_rgba(0,0,0,0.08)]"
            whileTap={shouldReduceMotion ? undefined : { scale: 0.985 }}
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FBE7E8] text-[#9D0B0F]">
              <MapPin className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-xl font-medium text-[#2B2B31]">Ubicacion</span>
              <span className="block text-sm text-[#6B6B74]">
                Ajustar en mapa · {selectedPosition.lat.toFixed(3)}, {selectedPosition.lng.toFixed(3)}
              </span>
            </span>
          </motion.button>
          <motion.div
            whileHover={shouldReduceMotion ? undefined : { y: -2 }}
            whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
          >
            <PrimaryButton
              type="button"
              onClick={() => void submitReport()}
              disabled={submitting}
              className="h-full min-h-[64px] w-full rounded-[22px] px-6 text-[18px]"
            >
              {submitting ? "Enviando..." : "Enviar reporte"}
            </PrimaryButton>
          </motion.div>
        </div>

        <AnimatePresence>
          {showMap ? (
            <motion.div
              className="mt-4 h-56 overflow-hidden rounded-[26px] border border-black/6"
              initial={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 224 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, height: 0 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.24 }}
            >
              <CityMap
                selectedPosition={selectedPosition}
                onPositionChange={setPosition}
                className="h-full overflow-hidden rounded-[26px]"
              />
            </motion.div>
          ) : null}
        </AnimatePresence>

        <AnimatePresence>
          {selectedCategory ? (
            <motion.div
              className="mt-4 rounded-[22px] bg-[#F1F2F4] px-4 py-3 text-sm text-[#5C5C65]"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
            >
              Categoria actual:{" "}
              <span className="font-semibold text-[#1C1C1E]">{selectedCategory.name}</span>
              <span className="ml-2 inline-flex rounded-full bg-white px-2 py-0.5 text-xs font-medium text-[#6B6B74]">
                {selectedCategory.group}
              </span>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {feedback ? (
            <motion.div
              key={`${feedback.tone}-${feedback.text}`}
              className={`mt-4 rounded-[22px] border px-4 py-3 text-sm ${
                feedback.tone === "success"
                  ? "border-[#B7E0C2] bg-[#E8F6ED] text-[#215735]"
                  : feedback.tone === "info"
                    ? "border-[#C7D3E5] bg-[#EEF3FA] text-[#36598A]"
                    : "border-[#E8C2C5] bg-[#FBEDEE] text-[#8F1016]"
              }`}
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.98, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.98, y: -6 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
            >
              {feedback.text}
            </motion.div>
          ) : null}
        </AnimatePresence>

        <div className="mt-5 flex flex-wrap items-center gap-3 text-base text-[#1C1C1E]">
          <button
            type="button"
            onClick={() => void submitReport()}
            className="inline-flex items-center gap-2"
          >
            <SendHorizontal className="h-4 w-4 text-[#1FA34A]" />
            Enviar
          </button>
          <span className="h-5 w-px bg-black/10" />
          <button type="button" onClick={saveDraft} className="inline-flex items-center gap-2">
            <Save className="h-4 w-4 text-[#8B8B93]" />
            Guardar borrador
          </button>
          <span className="h-5 w-px bg-black/10" />
          <button
            type="button"
            onClick={() => router.push("/")}
            className="inline-flex items-center gap-2"
          >
            <X className="h-4 w-4 text-[#8B8B93]" />
            Cancelar
          </button>
        </div>

        <div className="mt-5 grid grid-cols-4 gap-3 border-t border-black/6 pt-4 text-[#1C1C1E]">
          <div>
            <p className="text-[11px] leading-4 text-[#6C6C74]">Incidentes ultimos 30 dias</p>
            <p className="mt-1 text-2xl font-semibold">
              {metrics?.metrics.totalIncidents ?? 54}
            </p>
          </div>
          <div>
            <p className="text-[11px] leading-4 text-[#6C6C74]">/1,000</p>
            <p className="mt-1 text-2xl font-semibold">
              {formatNumber(averageRatePer1000, { maximumFractionDigits: 1 })}
            </p>
          </div>
          <div>
            <p className="text-[11px] leading-4 text-[#6C6C74]">/km²</p>
            <p className="mt-1 text-2xl font-semibold">
              {formatNumber(averageRatePerKm2, { maximumFractionDigits: 1 })}
            </p>
          </div>
          <div>
            <p className="text-[11px] leading-4 text-[#6C6C74]">IRZ</p>
            <p className="mt-1 text-2xl font-semibold">{metrics?.metrics.averageIrz ?? 78}</p>
          </div>
        </div>
      </motion.div>

      <EmergencyDialog
        open={emergencyOpen}
        onOpenChange={setEmergencyOpen}
        onContinue={() => setCriticalAcknowledged(true)}
      />
    </div>
  );
}
