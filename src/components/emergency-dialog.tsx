"use client";

import { AlertTriangle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function EmergencyDialog({
  open,
  onOpenChange,
  onContinue,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onContinue: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <div className="brand-gradient mb-2 flex h-12 w-12 items-center justify-center rounded-[20px] text-white shadow-[0_18px_36px_rgba(127,0,6,0.28)]">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <DialogTitle>Llama primero a emergencias</DialogTitle>
          <DialogDescription>
            Esta categoria puede implicar riesgo inmediato. Guardian Urbano no
            reemplaza canales oficiales de emergencia.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-3 py-4">
          {[
            ["911", "Seguridad"],
            ["107", "SAME / salud"],
            ["100", "Bomberos"],
            ["103", "Defensa civil"],
          ].map(([phone, label]) => (
            <Button key={phone} asChild variant="outline">
              <a href={`tel:${phone}`}>
                <Phone className="h-4 w-4" />
                {phone} · {label}
              </a>
            </Button>
          ))}
        </div>
        <Button
          className="w-full"
          onClick={() => {
            onContinue();
            onOpenChange(false);
          }}
        >
          Ya llame o no hay riesgo inmediato, continuar
        </Button>
      </DialogContent>
    </Dialog>
  );
}
