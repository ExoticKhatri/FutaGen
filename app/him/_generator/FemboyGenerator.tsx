"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Dices, Download, House, ImageIcon, Loader2, Shirt, SlidersHorizontal, User } from "lucide-react";
import CopyButton from "@/components/ui/inputs/CopyButton";
import Dropdown, { type DropdownOption } from "@/components/ui/inputs/Dropdown";
import Block from "@/components/ui/display/Block";
import Empty from "@/components/ui/display/Empty";
import Note from "@/components/ui/display/Note";
import PromptText from "@/components/ui/display/PromptText";
import Section from "@/components/ui/layout/Section";
import TwoUp from "@/components/ui/layout/TwoUp";
import { useAppSettings } from "@/hooks/page/useAppSettings";
import { useLeaveWarning } from "@/hooks/shared/useLeaveWarning";
import { ICON_BUTTON, PRIMARY_BUTTON, TEXT_BUTTON, TOUCH_AREA } from "@/utils/buttons";
import { DEFAULT_LOOK, FIELDS, OUTFIT_FIELDS, PERSON_FIELDS, REROLLED_FIELDS, rerollOutfit, type FieldId, type Look } from "./fields";
import { buildFemboyPrompt } from "./prompt";
import SwatchPicker from "./SwatchPicker";
import { useFemboyImage } from "./useFemboyImage";

const menuOptions = (field: FieldId): DropdownOption[] =>
  FIELDS[field].options.map((o) => ({ value: o.id, label: o.label, hint: "hint" in o ? o.hint : undefined }));

/** Built once, so an unchanged dropdown gets the same list on every render. */
const MENUS = Object.fromEntries((Object.keys(FIELDS) as FieldId[]).map((id) => [id, menuOptions(id)])) as Record<FieldId, DropdownOption[]>;

/** The femboy generator: who he is, his crossover outfit, and one picture of him. */
export default function FemboyGenerator() {
  const router = useRouter();
  const { settings } = useAppSettings();
  const [look, setLook] = useState<Look>(DEFAULT_LOOK);
  const [locked, setLocked] = useState<ReadonlySet<FieldId>>(new Set());
  const { running, image, error, generate } = useFemboyImage();
  useLeaveWarning(running);
  const prompt = useMemo(() => buildFemboyPrompt(look), [look]);

  const change = (field: FieldId, value: string) => setLook((prev) => ({ ...prev, [field]: value }));
  const toggleLock = (field: FieldId) =>
    setLocked((prev) => new Set(prev.has(field) ? [...prev].filter((f) => f !== field) : [...prev, field]));

  const lockFor = (field: FieldId) => ({
    locked: locked.has(field),
    onToggleLock: REROLLED_FIELDS.includes(field) ? () => toggleLock(field) : undefined,
  });

  const dropdown = (field: FieldId, showHints = false) => (
    <Dropdown
      key={field}
      label={FIELDS[field].label}
      value={look[field]}
      options={MENUS[field]}
      onChange={(value) => change(field, value)}
      disabled={running}
      showHints={showHints}
      {...lockFor(field)}
    />
  );
  const swatches = (field: FieldId) => <SwatchPicker field={field} look={look} onChange={change} disabled={running} {...lockFor(field)} />;

  return (
    <main className="flex min-h-dvh flex-col gap-4 bg-background p-4 md:h-dvh md:flex-row xl:gap-6 xl:p-6 2xl:gap-8 2xl:p-8">
      <h1 className="sr-only">Femboy generator</h1>

      <section aria-label="Preview" className="flex h-[80dvh] w-full flex-col gap-3 md:h-full md:min-h-0 md:w-2/5">
        {image ? (
          <div className="relative flex min-h-0 flex-1 items-center justify-center rounded-xl border border-border bg-surface-raised/60">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image.src} alt="Generated character" className={`max-h-full max-w-full object-contain transition-opacity ${running ? "opacity-40" : ""}`} />
            <a
              href={image.src}
              download={`femboy.${image.extension}`}
              title="Download image"
              aria-label="Download image"
              className={`${ICON_BUTTON} ${TOUCH_AREA} absolute right-2 top-2 bg-surface/80 backdrop-blur-sm`}
            >
              <Download size={12} />
            </a>
          </div>
        ) : (
          <Empty icon={running ? <Loader2 size={18} className="animate-spin text-accent" /> : <ImageIcon size={18} />}>
            {running ? "Drawing him" : "No image yet"}
          </Empty>
        )}
        {error && <Note danger>{error}</Note>}
        <div className="flex shrink-0 gap-2">
          <button type="button" disabled={running} onClick={() => router.push("/")} title="Home" aria-label="Home" className={`${TEXT_BUTTON} rounded-full! px-4!`}>
            <House size={13} />
          </button>
          <button type="button" disabled={running} onClick={() => setLook((prev) => rerollOutfit(prev, locked))} className={`${TEXT_BUTTON} rounded-full! px-5!`}>
            <Dices size={13} /> New outfit
          </button>
          <button type="button" disabled={running} onClick={() => generate(look, settings.imageProvider)} className={`${PRIMARY_BUTTON} flex-1 py-3`}>
            {running ? "Generating" : "Generate"}
          </button>
        </div>
      </section>

      <section aria-label="Controls" className="w-full space-y-6 md:relative md:h-full md:min-h-0 md:w-3/5 md:overflow-y-auto md:pt-2">
        <Section icon={<User size={13} />} title="Him">
          <TwoUp>
            {swatches("skin")}
            {swatches("hairColour")}
            {PERSON_FIELDS.map((field) => dropdown(field))}
          </TwoUp>
        </Section>

        <Section icon={<Shirt size={13} />} title="Outfit">
          <TwoUp>
            {OUTFIT_FIELDS.map((field) => dropdown(field, field === "fusion"))}
            {swatches("mainColour")}
            {swatches("accentColour")}
          </TwoUp>
        </Section>

        <Section icon={<SlidersHorizontal size={13} />} title="Picture">
          {dropdown("style", true)}
          <TwoUp>
            {dropdown("framing")}
            {dropdown("ratio")}
          </TwoUp>
        </Section>

        <Block label="Prompt" action={<CopyButton text={prompt} label="Copy prompt" />}>
          <PromptText text={prompt} />
        </Block>
      </section>
    </main>
  );
}
