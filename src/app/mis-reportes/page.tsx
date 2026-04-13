import { MobileViewport } from "@/components/mobile-viewport";
import { MyReportsClient } from "@/components/my-reports-client";
import { Skeleton } from "@/components/ui/skeleton";
import { Suspense } from "react";

export default function MisReportesPage() {
  return (
    <MobileViewport>
      <Suspense
        fallback={
          <div className="container space-y-4 py-8">
            <Skeleton className="h-24" />
            <Skeleton className="h-80" />
          </div>
        }
      >
        <MyReportsClient />
      </Suspense>
    </MobileViewport>
  );
}
