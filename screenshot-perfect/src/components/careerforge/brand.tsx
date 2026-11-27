import { Sparkles } from "lucide-react";

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 font-display font-semibold text-foreground">
      <span className="flex size-9 items-center justify-center rounded-md bg-primary text-primary-foreground shadow-sm">
        <Sparkles aria-hidden="true" className="size-[18px]" />
      </span>
      {!compact && <span className="text-[17px]">CareerForge<span className="text-primary"> AI</span></span>}
    </span>
  );
}