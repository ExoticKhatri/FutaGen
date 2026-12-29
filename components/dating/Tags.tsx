import { Crown, Dumbbell, Eye, Feather, Flame, Gem, HeartHandshake, Laugh, Lock, MessageCircle, Skull, Tornado, Users, type LucideIcon } from "lucide-react";
import type { MeterId } from "@/lib/profile/meters";
import type { ProfileTag } from "@/types/dating";

const ICONS: Record<MeterId, LucideIcon> = {
  force: Dumbbell,
  social: Users,
  warmth: HeartHandshake,
  openness: Eye,
  intent: Gem,
  appetite: Flame,
  dirtyTalk: MessageCircle,
  jealousy: Lock,
  humour: Laugh,
  polish: Feather,
  ego: Crown,
  chaos: Tornado,
  demon: Skull,
};

/** What stands out about her, in a word or two each. */
export default function Tags({ tags }: { tags: readonly ProfileTag[] }) {
  if (tags.length === 0) return null;
  return (
    <ul aria-label="Personality" className="flex flex-wrap gap-1.5">
      {tags.map(({ meter, label }) => {
        const Icon = ICONS[meter];
        return (
          <li key={meter} className="flex items-center gap-1.5 rounded-full border border-white/15 bg-black/35 px-2.5 py-1 text-xs font-medium text-white/90">
            <Icon size={12} aria-hidden className="shrink-0 text-accent" />
            {label}
          </li>
        );
      })}
    </ul>
  );
}
