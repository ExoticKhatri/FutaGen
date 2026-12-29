import { Flame, Heart, HeartCrack, Zap, type LucideIcon } from "lucide-react";
import type { ProfileText } from "@/types/dating";
import SectionLabel from "./SectionLabel";

interface ChipsProps {
  label: string;
  icon: LucideIcon;
  items: readonly string[];
  accent?: boolean;
}

function Chips({ label, icon, items, accent = false }: ChipsProps) {
  return (
    <div className="space-y-2">
      <SectionLabel icon={icon}>{label}</SectionLabel>
      <ul className="flex flex-wrap gap-1.5">
        {items.map((item, i) => (
          <li key={i} className={`rounded-2xl border px-2.5 py-1 text-xs ${accent ? "border-accent/30 bg-accent/5 text-accent" : "border-border text-foreground/80"}`}>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** What she can do, wants and can't stand: everything in a profile under its bio. */
export default function ProfileSections({ profile }: { profile: Pick<ProfileText, "abilities" | "kinks" | "likes" | "dislikes"> }) {
  const { abilities, kinks, likes, dislikes } = profile;
  return (
    <>
      <div className="space-y-2">
        <SectionLabel icon={Zap}>Abilities</SectionLabel>
        <ul className="space-y-2">
          {abilities.map(({ name: ability, use }) => (
            <li key={ability} className="space-y-1 rounded-xl border border-accent/20 bg-accent/5 p-3">
              <p className="text-sm font-bold text-accent">{ability}</p>
              <p className="wrap-break-word text-sm text-foreground/90">{use}</p>
            </li>
          ))}
        </ul>
      </div>
      <Chips label="Kinks" icon={Flame} items={kinks} accent />
      <Chips label="Likes" icon={Heart} items={likes} />
      <Chips label="Dislikes" icon={HeartCrack} items={dislikes} />
    </>
  );
}
