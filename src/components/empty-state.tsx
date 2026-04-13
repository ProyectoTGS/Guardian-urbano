import { ClipboardList } from "lucide-react";

export function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-[28px] border border-dashed border-white/10 bg-[#141419] p-6 text-center text-white">
      <ClipboardList className="mx-auto mb-3 h-8 w-8 text-white/50" />
      <h3 className="text-base font-semibold">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-white/62">{description}</p>
    </div>
  );
}
