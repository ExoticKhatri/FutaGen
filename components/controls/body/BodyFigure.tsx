import type { CSSProperties } from "react";
import { figureParamsFor, frontView, sideView } from "@/lib/body/geometry";
import type { BodyMetrics, BodyValues } from "@/lib/body/model";

/** Fixed stage: 9 ft always fits, so height differences are drawn to scale. */
const STAGE = { width: 360, height: 404, ground: 386, unitsPerFoot: 37, frontX: 122, sideX: 282 } as const;
const FOOT_LINES = [4, 5, 6, 7, 8, 9] as const;

const SHAPE_STYLE: CSSProperties = {
  fill: "color-mix(in oklab, var(--accent) 16%, var(--surface))",
  stroke: "var(--accent)",
  strokeWidth: 1.2,
  strokeLinejoin: "round",
};
const DETAIL_STYLE: CSSProperties = { fill: "none", stroke: "var(--accent)", strokeLinecap: "round" };
const HORN_STYLE: CSSProperties = { fill: "var(--accent)", opacity: 0.85 };
const GUIDE_STYLE: CSSProperties = { stroke: "var(--border)" };
const CAPTION_STYLE: CSSProperties = { fill: "var(--muted)" };

interface BodyFigureProps {
  body: BodyValues;
  metrics: BodyMetrics;
}

export default function BodyFigure({ body, metrics }: BodyFigureProps) {
  const H = (body.heightIn / 12) * STAGE.unitsPerFoot;
  const params = figureParamsFor(body, metrics, H);
  const front = frontView(params);
  const side = sideView(params);
  const top = STAGE.ground - H;

  return (
    <svg
      viewBox={`0 0 ${STAGE.width} ${STAGE.height}`}
      className="h-auto w-full"
      role="img"
      aria-label={`${metrics.heightBand.label} ${metrics.build.label} ${metrics.silhouette.label} body, front and side view`}
    >
      {FOOT_LINES.map((ft) => {
        const y = STAGE.ground - ft * STAGE.unitsPerFoot;
        return (
          <g key={ft}>
            <line x1={30} x2={STAGE.width - 4} y1={y} y2={y} style={GUIDE_STYLE} strokeDasharray="2 4" strokeWidth={0.75} />
            <text x={4} y={y + 3} fontSize={8} fontFamily="monospace" style={CAPTION_STYLE}>
              {ft} ft
            </text>
          </g>
        );
      })}
      <line x1={0} x2={STAGE.width} y1={STAGE.ground} y2={STAGE.ground} style={GUIDE_STYLE} />

      <g transform={`translate(${STAGE.frontX} ${top})`}>
        <path d={front.torso} style={SHAPE_STYLE} />
        {front.arms.map((d, i) => (
          <path key={i} d={d} style={SHAPE_STYLE} />
        ))}
        {front.bustOpacity > 0 && (
          <path d={front.bustLine} style={{ ...DETAIL_STYLE, strokeWidth: 0.9 }} opacity={front.bustOpacity} />
        )}
        {front.absOpacity > 0.02 && (
          <path d={front.abs} style={{ ...DETAIL_STYLE, strokeWidth: 0.8 }} opacity={front.absOpacity * 0.7} />
        )}
        <path d={front.horns} style={HORN_STYLE} />
        <ellipse {...front.head} style={SHAPE_STYLE} />
      </g>

      <g transform={`translate(${STAGE.sideX} ${top})`}>
        <path d={side.body} style={SHAPE_STYLE} />
        <path d={side.horn} style={HORN_STYLE} />
        <ellipse {...side.head} style={SHAPE_STYLE} />
      </g>

      {(
        [
          ["FRONT", STAGE.frontX],
          ["SIDE", STAGE.sideX],
        ] as const
      ).map(([label, x]) => (
        <text key={label} x={x} y={STAGE.height - 4} fontSize={8} textAnchor="middle" letterSpacing={2} style={CAPTION_STYLE}>
          {label}
        </text>
      ))}
    </svg>
  );
}
