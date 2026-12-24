import type { ReactNode } from "react";
import { lengthGates } from "./model";

interface Card {
  title: string;
  body: ReactNode;
}

/** Static: built once from the option data, so it can never drift from the controls. */
const GATES = lengthGates();

function GateList() {
  return (
    <ul className="space-y-1">
      {GATES.map((gate) => (
        <li key={gate.length} className="flex gap-2">
          <span className="w-20 shrink-0 font-mono text-accent">{gate.length}+</span>
          <span>{gate.items.join(", ")}</span>
        </li>
      ))}
    </ul>
  );
}

const CARDS: readonly Card[] = [
  {
    title: "Four layers, one job each",
    body: (
      <p>
        <b className="text-foreground/90">Shape</b> is what the mass of hair looks like, <b className="text-foreground/90">Styling</b> is how
        it is worn, <b className="text-foreground/90">Color</b> is what paints it, and <b className="text-foreground/90">Uncanny</b> is what it
        is made of and how it moves. Today&apos;s hair list mixes all four into one name; here each one is its own control.
      </p>
    ),
  },
  {
    title: "Every combination is valid",
    body: (
      <p>
        No control limits another. A material is not a hairstyle: it is what the shape is made of. Waist-length snakes at 3A are long
        serpents coiled in loose spirals, a high ponytail of flame is a ponytail made of fire, and color paints the material, so emerald
        snakes and violet flames just work.
      </p>
    ),
  },
  {
    title: "Length is the only gate",
    body: (
      <div className="space-y-2">
        <p>
          Some things need hair to exist. Below its length a control dims; its value is kept and comes back when the hair grows. Bald turns
          everything off. Transformation also needs a material to turn into.
        </p>
        <GateList />
      </div>
    ),
  },
  {
    title: "Numbers with their scales",
    body: (
      <p>
        Like the body, every value reaches the prompt with the scale it sits on. Length is a share of her own height, measured as worn after
        curl shrinkage, so waist-length stays waist-length on a 4 ft or a 9 ft body. Curl uses the 1A–4C hair typing stylists use, with
        loop sizes. Natural colors use the colorist&apos;s 1–10 depth levels; dyed ones use hue degrees and lightness.
      </p>
    ),
  },
  {
    title: "Where the old titles go",
    body: (
      <p>
        Pixie Cut and Short Bob become length + fringe. Ponytail, Space Buns and Braided become a style. Rainbow Ombre, Void Black and Opal
        Sheen become color + pattern (two colors per pattern). Flame, Smoke, Ink Tendril and Crystal Shard become a material + how much of
        the hair it takes. Floating Hair becomes motion. The presets rebuild them from settings alone.
      </p>
    ),
  },
  {
    title: "When we build it for real",
    body: (
      <p>
        About 14 seed characters (one per control, fewer if packed) replace today&apos;s 2-character hair slot, so the seed version goes up.
        Rerolls lean toward the typical marker the way the body does, every control gets its own lock, and a HAIR section joins BODY in the
        semi prompt.
      </p>
    ),
  },
];

export function Explainer() {
  return (
    <section aria-labelledby="hair-how-title" className="space-y-3">
      <h2 id="hair-how-title" className="px-1 text-[10px] font-bold uppercase tracking-[0.2em] text-foreground/90">
        How it works
      </h2>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {CARDS.map((card) => (
          <article key={card.title} className="space-y-2 rounded-xl border border-border bg-surface-raised/60 p-4 text-[12px] leading-relaxed text-muted">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-foreground/90">{card.title}</h3>
            {card.body}
          </article>
        ))}
      </div>
    </section>
  );
}
