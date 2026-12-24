"use client";

import { Scissors } from "lucide-react";
import { ControlBlock } from "@/components/controls/body/controls";
import { CONTROL_LABELS, CONTROL_MIN_LENGTH, shows } from "./model";
import { ChipGrid, GateNote, Hint, LayerSection, type Chip, type LayerProps } from "./parts";
import { LENGTHS } from "./shape";
import { DETAILS, FRINGES, STYLES, byKey, type DetailKey, type FringeKey, type Option, type StyleKey } from "./styling";

/** Chips for options that each need some length; the note names it when it is above the control's own minimum. */
function lengthChips<K extends string>(options: readonly Option<K>[], length: number, floor: number): readonly Chip<K>[] {
  return options.map((o) => ({
    key: o.key,
    label: o.label,
    note: o.minLength > floor ? `${LENGTHS[o.minLength].label}+` : undefined,
    disabled: length < o.minLength,
  }));
}

export function StylingLayer({ hair, resolved, onChange, lock }: LayerProps) {
  const style = byKey(STYLES, hair.style);
  const fringe = byKey(FRINGES, hair.fringe);
  const fringeOn = shows("fringe", hair.length);
  const detailsOn = shows("details", hair.length);
  const styleText = resolved.styleFellBack ? `${style.label} → loose for now` : style.label;
  const detailText = hair.details.length === 0 ? "none" : `${hair.details.length} on`;

  const toggleDetail = (key: DetailKey) => {
    const next = hair.details.includes(key) ? hair.details.filter((d) => d !== key) : [...hair.details, key];
    onChange({ details: DETAILS.map((d) => d.key).filter((k) => next.includes(k)) });
  };

  return (
    <LayerSection icon={Scissors} title="Styling" note="how it is worn">
      <ControlBlock label={CONTROL_LABELS.style} value={styleText} {...lock("style")}>
        <ChipGrid<StyleKey>
          chips={lengthChips(STYLES, hair.length, CONTROL_MIN_LENGTH.style)}
          isActive={(k) => k === hair.style}
          onPick={(value) => onChange({ style: value })}
          ariaLabel="How the hair is worn"
          className="grid-cols-3 @md:grid-cols-5 @2xl:grid-cols-7"
          disabled={hair.length === 0}
        />
        {resolved.styleFellBack && (
          <Hint>
            {style.label} needs {LENGTHS[style.minLength].label.toLowerCase()} length. It stays selected and comes back when the
            hair is long enough.
          </Hint>
        )}
      </ControlBlock>

      <div className="grid gap-4 @lg:grid-cols-2">
        <ControlBlock label={CONTROL_LABELS.fringe} value={fringe.label} {...lock("fringe")}>
          <ChipGrid<FringeKey>
            chips={lengthChips(FRINGES, hair.length, CONTROL_MIN_LENGTH.fringe)}
            isActive={(k) => k === hair.fringe}
            onPick={(value) => onChange({ fringe: value })}
            ariaLabel="Fringe and part"
            className="grid-cols-2 @md:grid-cols-4 @lg:grid-cols-2"
            disabled={!fringeOn}
          />
          {!fringeOn && <GateNote control="fringe" />}
        </ControlBlock>

        <ControlBlock label={CONTROL_LABELS.details} value={detailText} {...lock("details")}>
          <ChipGrid<DetailKey>
            chips={lengthChips(DETAILS, hair.length, CONTROL_MIN_LENGTH.details)}
            isActive={(k) => hair.details.includes(k)}
            onPick={toggleDetail}
            ariaLabel="Details, any number at once"
            className="grid-cols-2"
            disabled={!detailsOn}
          />
          {detailsOn ? <Hint>Any number at once.</Hint> : <GateNote control="details" />}
        </ControlBlock>
      </div>
    </LayerSection>
  );
}
