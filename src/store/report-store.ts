"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { ReportPayload } from "@/types/domain";

export type QueuedReport = {
  tempId: string;
  createdAt: string;
  payload: ReportPayload;
};

type ReportStore = {
  reportIds: string[];
  queuedReports: QueuedReport[];
  addReportId: (id: string) => void;
  queueReport: (payload: ReportPayload) => void;
  removeQueuedReport: (tempId: string) => void;
};

export const useReportStore = create<ReportStore>()(
  persist(
    (set) => ({
      reportIds: [],
      queuedReports: [],
      addReportId: (id) =>
        set((state) => ({
          reportIds: state.reportIds.includes(id)
            ? state.reportIds
            : [id, ...state.reportIds].slice(0, 30),
        })),
      queueReport: (payload) =>
        set((state) => ({
          queuedReports: [
            ...state.queuedReports,
            {
              tempId: `queue-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              createdAt: new Date().toISOString(),
              payload,
            },
          ].slice(-10),
        })),
      removeQueuedReport: (tempId) =>
        set((state) => ({
          queuedReports: state.queuedReports.filter((item) => item.tempId !== tempId),
        })),
    }),
    {
      name: "guardian-urbano-session",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
