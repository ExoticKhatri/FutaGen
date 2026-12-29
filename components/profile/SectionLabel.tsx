import type { LucideIcon } from "lucide-react";
import { CAPS_LABEL } from "@/utils/labels";

/** Names one part of a profile. */
export default function SectionLabel({ icon: Icon, children }: { icon: LucideIcon; children: string }) {
  return (
    <h3 className={`${CAPS_LABEL} flex items-center gap-1.5 text-muted`}>
      <Icon size={12} aria-hidden className="text-accent" />
      {children}
    </h3>
  );
}
