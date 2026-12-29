"use client";

import { memo, useCallback, useMemo } from "react";
import { Sliders } from "lucide-react";
import Dropdown, { type DropdownOption } from "@/components/ui/inputs/Dropdown";
import Section from "@/components/ui/layout/Section";
import { TRAIT_LIBRARY } from "@/data/demonlady";
import { ENABLED_TRAITS, SPECIAL_SLOTS, type ResolvedTraits } from "@/lib/seed/traits";
import type { StandardTraitCategory, TraitVariant } from "@/types/traits";

// The trait lists never change, so their menu options are built once.
const toOptions = (variants: readonly TraitVariant[] = []): DropdownOption[] =>
  variants.map((v, index) => ({ value: String(index), label: `${v.code} — ${v.title}` }));

const NO_DATA: DropdownOption[] = [{ value: "", label: "No data" }];
const STANDARD_OPTIONS = Object.fromEntries(
  ENABLED_TRAITS.map((cat) => [cat, TRAIT_LIBRARY[cat]?.length ? toOptions(TRAIT_LIBRARY[cat]) : NO_DATA])
) as Record<StandardTraitCategory, DropdownOption[]>;
const SPECIAL_OPTIONS: DropdownOption[] = [{ value: "", label: "None" }, ...toOptions(TRAIT_LIBRARY.special)];

const capitalise = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);

interface StandardFieldProps {
  category: StandardTraitCategory;
  index: number | undefined;
  locked: boolean;
  disabled: boolean;
  onChange: (category: StandardTraitCategory, index: number) => void;
  onToggleLock: (category: StandardTraitCategory) => void;
}

const StandardField = memo(function StandardField({ category, index, locked, disabled, onChange, onToggleLock }: StandardFieldProps) {
  const change = useCallback(
    (value: string) => {
      if (value) onChange(category, Number(value));
    },
    [category, onChange]
  );
  const toggle = useCallback(() => onToggleLock(category), [category, onToggleLock]);

  return (
    <Dropdown
      label={capitalise(category)}
      value={index === undefined ? "" : String(index)}
      options={STANDARD_OPTIONS[category]}
      onChange={change}
      disabled={disabled}
      locked={locked}
      onToggleLock={toggle}
    />
  );
});

const ignore = () => undefined;

/** Stands where a trait's dropdown would be while the mode decides that trait. */
const FixedField = memo(function FixedField({ category, text }: { category: StandardTraitCategory; text: string }) {
  const options = useMemo(() => [{ value: "", label: text }], [text]);
  return <Dropdown label={capitalise(category)} value="" options={options} onChange={ignore} disabled />;
});

interface SpecialFieldProps {
  slot: number;
  index: number | null;
  /** Traits the other slots already show, comma-separated (a string so the field stays memoised). */
  taken: string;
  locked: boolean;
  disabled: boolean;
  onChange: (slot: number, index: number | null) => void;
  onToggleLock: (slot: number) => void;
}

const SpecialField = memo(function SpecialField({ slot, index, taken, locked, disabled, onChange, onToggleLock }: SpecialFieldProps) {
  const options = useMemo(() => {
    const used = new Set(taken.split(","));
    return SPECIAL_OPTIONS.filter((o) => o.value === "" || !used.has(o.value));
  }, [taken]);
  const toggle = useCallback(() => onToggleLock(slot), [slot, onToggleLock]);
  const change = useCallback(
    (value: string) => {
      // An empty slot has nothing for reroll to keep, so clearing it also releases its lock.
      if (value === "" && locked) onToggleLock(slot);
      onChange(slot, value === "" ? null : Number(value));
    },
    [slot, locked, onChange, onToggleLock]
  );

  return (
    <Dropdown
      label={`Special ${slot + 1}`}
      value={index === null ? "" : String(index)}
      options={options}
      onChange={change}
      disabled={disabled}
      accent
      locked={locked}
      onToggleLock={toggle}
      lockDisabled={index === null && !locked}
    />
  );
});

interface TraitGridProps {
  traits: ResolvedTraits;
  /** Traits the mode decides itself, with what to show for them; they can't be changed then. */
  fixedTraits?: Partial<Record<StandardTraitCategory, string>>;
  onTraitChange: (category: StandardTraitCategory, index: number) => void;
  onSpecialChange: (slot: number, index: number | null) => void;
  disabled?: boolean;
  /** Locked traits survive a reroll. */
  lockedCats: ReadonlySet<StandardTraitCategory>;
  onToggleCatLock: (category: StandardTraitCategory) => void;
  lockedSpecialSlots: ReadonlySet<number>;
  onToggleSpecialLock: (slot: number) => void;
}

/** The list traits: one dropdown per category, plus the special slots. */
export default memo(function TraitGrid({
  traits,
  fixedTraits = {},
  onTraitChange,
  onSpecialChange,
  disabled = false,
  lockedCats,
  onToggleCatLock,
  lockedSpecialSlots,
  onToggleSpecialLock,
}: TraitGridProps) {
  return (
    <Section icon={<Sliders size={12} />} title="Traits" dimmed={disabled} className="@container">
      <div className="grid grid-cols-2 gap-4 @xl:grid-cols-4">
        {ENABLED_TRAITS.map((category) => {
          const fixed = fixedTraits[category];
          return fixed ? (
            <FixedField key={category} category={category} text={fixed} />
          ) : (
            <StandardField
              key={category}
              category={category}
              index={traits.standard[category]}
              locked={lockedCats.has(category)}
              disabled={disabled}
              onChange={onTraitChange}
              onToggleLock={onToggleCatLock}
            />
          );
        })}

        {Array.from({ length: SPECIAL_SLOTS }, (_, slot) => (
          <SpecialField
            key={slot}
            slot={slot}
            index={traits.special[slot]}
            taken={traits.special.filter((other, i) => i !== slot && other !== null).join(",")}
            locked={lockedSpecialSlots.has(slot)}
            disabled={disabled}
            onChange={onSpecialChange}
            onToggleLock={onToggleSpecialLock}
          />
        ))}
      </div>
    </Section>
  );
});
