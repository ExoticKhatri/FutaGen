import Rows from "@/components/ui/display/Rows";
import { CAPS_LABEL } from "@/utils/labels";
import { summary } from "@/lib/profile/character";
import { describeLooks } from "@/lib/profile/looks";
import { METER_IDS, METERS, stepOf } from "@/lib/profile/meters";
import ProfileSections from "./ProfileSections";
import { SHEET_FIELDS, type CharacterProfile, type Sheet } from "@/lib/profile/profile";

const FIELD_LABELS: Record<keyof Sheet, string> = {
  life: "Life",
  habit: "Habit",
  history: "History",
  voice: "Voice",
  role: "Role",
  angle: "Angle",
  powers: "Power ideas",
};

/** One written profile, with what it was made from folded away under it. */
export default function ProfileDetails({ profile }: { profile: CharacterProfile }) {
  const { character, sheet, name, age, bio } = profile;
  const made = [
    ...describeLooks(character.seed),
    ...METER_IDS.map((id) => [METERS[id].label, stepOf(id, character.meters[id]).label] as const),
    ...SHEET_FIELDS.map((field) => [FIELD_LABELS[field], sheet[field]] as const),
  ];
  return (
    <article className="space-y-3">
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-foreground">
            {name} <span className="font-normal text-muted">{age}</span>
          </h2>
          <p className="font-mono text-[11px] text-muted">{summary(character.meters)}</p>
        </div>
      </header>
      <p className="wrap-break-word text-sm leading-relaxed text-foreground/90">{bio}</p>
      <ProfileSections profile={profile} />
      <details>
        <summary className={`${CAPS_LABEL} w-fit cursor-pointer py-1 text-muted hover:text-accent`}>Behind it</summary>
        <div className="pt-2">
          <Rows items={made} />
        </div>
      </details>
    </article>
  );
}
