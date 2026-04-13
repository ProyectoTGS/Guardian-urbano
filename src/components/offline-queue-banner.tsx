"use client";

import { useCallback, useEffect, useState } from "react";
import { WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useReportStore } from "@/store/report-store";

export function OfflineQueueBanner() {
  const [isOnline, setIsOnline] = useState(true);
  const [isFlushing, setIsFlushing] = useState(false);
  const queuedReports = useReportStore((state) => state.queuedReports);
  const removeQueuedReport = useReportStore((state) => state.removeQueuedReport);
  const addReportId = useReportStore((state) => state.addReportId);

  const flushQueue = useCallback(async () => {
    if (!navigator.onLine || queuedReports.length === 0 || isFlushing) return;
    setIsFlushing(true);
    try {
      for (const queued of queuedReports) {
        const response = await fetch("/api/incidents", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(queued.payload),
        });
        if (!response.ok) break;
        const data = (await response.json()) as { incident?: { id: string } };
        if (data.incident?.id) addReportId(data.incident.id);
        removeQueuedReport(queued.tempId);
      }
    } finally {
      setIsFlushing(false);
    }
  }, [addReportId, isFlushing, queuedReports, removeQueuedReport]);

  useEffect(() => {
    const update = () => setIsOnline(navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  useEffect(() => {
    if (isOnline && queuedReports.length > 0) {
      void flushQueue();
    }
  }, [flushQueue, isOnline, queuedReports.length]);

  if (queuedReports.length === 0) return null;

  return (
    <div className="container pt-2">
      <div className="floating-panel flex flex-col gap-3 border border-[#5F2729] bg-[rgba(127,0,6,0.34)] px-4 py-3 text-sm text-[#FFE4E5] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2">
          <WifiOff className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            {isOnline
              ? "Estamos enviando reportes pendientes."
              : "Tu reporte se enviara cuando vuelva la conexion."}
          </span>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={() => void flushQueue()}
          disabled={!isOnline || isFlushing}
        >
          {isFlushing ? "Enviando..." : "Reintentar"}
        </Button>
      </div>
    </div>
  );
}
