"use client";

import { Ruler } from "lucide-react";
import { ControlBlock, RangeTrack, Stats, XYPad, type Tick } from "@/components/controls/body/controls";
import { cellAt } from "@/lib/body/model";
import { CONTROL_LABELS, shows } from "./model";
import { GateNote, Hint, LayerSection, type LayerProps } from "./parts";
import {
  BODY_GRID,
  CURLS,
  LENGTHS,
  PAD_TYPICAL,
  SHEENS,
  curlFamily,
  outlineWidth,
  padPercent,
} from "./shape";
import { CurlGlyph } from "./visuals";

const LENGTH_TICKS: readonly Tick[] = [0, 4, 9, 13, 16].map((i) => ({ value: i, label: LENGTHS[i].label }));
const CURL_TICKS: readonly Tick[] = [0, 3, 6, 9, 11].map((i) => ({ value: i, label: CURLS[i].code }));
const SHEEN_TICKS: readonly Tick[] = SHEENS.map((s, i) => ({ value: i, label: s.label }));

export function ShapeLayer({ hair, onChange, lock }: LayerProps) {
  const length = LENGTHS[hair.length];
  const curl = CURLS[hair.curl];
  const cell = cellAt(BODY_GRID, hair.volume, hair.order);
  const bodyOn = shows("body", hair.length);
  const curlOn = shows("curl", hair.length);
  const sheenOn = shows("sheen", hair.length);
  const lengthText = `${length.label} · ${length.pct}% of height`;

  return (
    <LayerSection icon={Ruler} title="Shape" note="what the mass of hair looks like">
      <ControlBlock label={CONTROL_LABELS.length} value={lengthText} {...lock("length")}>
        <RangeTrack
          min={0}
          max={LENGTHS.length - 1}
          value={hair.length}
          onChange={(value) => onChange({ length: value })}
          ariaLabel="Hair length, by body landmark"
          valueText={lengthText}
          ticks={LENGTH_TICKS}
        />
        <Hint>Body landmarks, not centimetres: the same stop lands in the same place at 4 ft or 9 ft.</Hint>
      </ControlBlock>

      <div className="grid gap-4 @lg:grid-cols-2">
        <ControlBlock label={CONTROL_LABELS.body} value={cell.label} {...lock("body")}>
          <XYPad
            grid={BODY_GRID}
            x={hair.volume}
            y={hair.order}
            typical={PAD_TYPICAL}
            onChange={(volume, order) => onChange({ volume, order })}
            xAxis={["Flat", "Huge"]}
            yAxis={["Neat", "Wild"]}
            ariaLabel="Volume and order: left and right for how big, up and down for how wild"
            valueText={`${cell.label}, volume ${padPercent(hair.volume)}, order ${padPercent(hair.order)}`}
            disabled={!bodyOn}
          />
          <Stats
            items={[
              ["outline", `${outlineWidth(hair.volume).toFixed(1)}× head`],
              ["order", `${padPercent(hair.order)} / 100`],
            ]}
          />
          {!bodyOn && <GateNote control="body" />}
        </ControlBlock>

        <div className="space-y-4">
          <ControlBlock label={CONTROL_LABELS.curl} value={`${curl.code} · ${curlFamily(hair.curl)}`} {...lock("curl")}>
            <CurlGlyph step={hair.curl} dim={!curlOn} />
            <RangeTrack
              min={0}
              max={CURLS.length - 1}
              value={hair.curl}
              onChange={(value) => onChange({ curl: value })}
              ariaLabel="Curl pattern, 1A to 4C"
              valueText={`${curl.code}, ${curlFamily(hair.curl)}`}
              ticks={CURL_TICKS}
              disabled={!curlOn}
            />
            {curlOn ? <Hint>{curl.size}</Hint> : <GateNote control="curl" />}
          </ControlBlock>

          <ControlBlock label={CONTROL_LABELS.sheen} value={SHEENS[hair.sheen].label} {...lock("sheen")}>
            <RangeTrack
              min={0}
              max={SHEENS.length - 1}
              value={hair.sheen}
              onChange={(value) => onChange({ sheen: value })}
              ariaLabel="Sheen, matte to mirror"
              valueText={SHEENS[hair.sheen].label}
              ticks={SHEEN_TICKS}
              disabled={!sheenOn}
            />
            {!sheenOn && <GateNote control="sheen" />}
          </ControlBlock>
        </div>
      </div>
    </LayerSection>
  );
}
