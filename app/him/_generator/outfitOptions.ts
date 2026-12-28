import type { Option } from "./fields";

/** An everyday garment the lingerie is crossed with. */
export interface Garment extends Option {
  /** What it is made of. */
  material: string;
  /** The details that make it recognisable even when almost nothing of it is left. Plural. */
  parts: string;
}

/** No school or childlike clothing in here: he always reads as a grown man. */
export const GARMENTS: readonly Garment[] = [
  { id: "denim_jacket", label: "Denim jacket", prompt: "denim jacket", material: "washed denim with contrast topstitching", parts: "the pointed collar, metal shank buttons and flap pockets" },
  { id: "hoodie", label: "Hoodie", prompt: "hoodie", material: "soft brushed jersey", parts: "the hood, drawstrings, ribbed cuffs and front pouch pocket" },
  { id: "tuxedo", label: "Tuxedo", prompt: "tuxedo", material: "fine wool with satin facing", parts: "the satin lapels, bow tie, pleated shirt front and stud buttons" },
  { id: "business_suit", label: "Pinstripe suit", prompt: "pinstripe business suit", material: "pinstriped suiting wool", parts: "the notched lapels, necktie, waistcoat points and welt pockets" },
  { id: "trench_coat", label: "Trench coat", prompt: "trench coat", material: "crisp cotton gabardine", parts: "the storm flap, epaulettes, buckled belt and double row of buttons" },
  { id: "biker_jacket", label: "Biker jacket", prompt: "leather biker jacket", material: "supple black leather", parts: "the wide lapels, diagonal zip, snaps and belted hem" },
  { id: "knit_sweater", label: "Cable knit sweater", prompt: "cable knit sweater", material: "chunky cable knit wool", parts: "the rolled neck, braided cables, ribbed hem and long cuffs" },
  { id: "dress_shirt", label: "Dress shirt", prompt: "white dress shirt", material: "crisp cotton poplin", parts: "the stiff collar, button placket, French cuffs and cufflinks" },
  { id: "football_jersey", label: "Sports jersey", prompt: "sports jersey", material: "perforated athletic mesh", parts: "the striped sleeve bands, V neck and bold side panels" },
  { id: "tracksuit", label: "Tracksuit", prompt: "retro tracksuit", material: "glossy tricot", parts: "the racing side stripes, high zip collar and elastic waistband" },
  { id: "raincoat", label: "Clear raincoat", prompt: "transparent raincoat", material: "clear glossy vinyl", parts: "the taped seams, snap buttons and hood edge" },
  { id: "kimono", label: "Kimono", prompt: "kimono", material: "patterned silk brocade", parts: "the crossed collar, wide obi sash, obi cord and hanging sleeve panels" },
  { id: "overalls", label: "Work overalls", prompt: "work overalls", material: "heavy canvas", parts: "the bib, brass clasps, shoulder straps and tool loops" },
  { id: "puffer", label: "Puffer jacket", prompt: "puffer jacket", material: "quilted glossy nylon", parts: "the padded channels, funnel collar and toggles" },
  { id: "military_parade", label: "Parade uniform", prompt: "ceremonial parade uniform", material: "dense dark felt", parts: "the braided frogging, epaulettes, stand collar and gold cord" },
  { id: "cardigan", label: "Cardigan", prompt: "cardigan", material: "fine fuzzy mohair", parts: "the button band, ribbed edge and patch pockets" },
];

/** How the two are crossed. `build` writes the design sentence. */
export interface Fusion extends Option {
  build: (garment: Garment, lingerie: string, fabric: string) => string;
}

export const FUSIONS: readonly Fusion[] = [
  {
    id: "recut", label: "Recut", hint: "The lingerie is sewn from the garment", prompt: "recut",
    build: (g, l, f) => `A ${g.prompt} has been taken apart and sewn into ${l}. The lingerie itself is made of ${g.material}, with small insets of ${f}, and ${g.parts} are moved to new places as its edges, straps and fastenings.`,
  },
  {
    id: "skeleton", label: "Skeleton", hint: "Only the garment's seams and edges remain", prompt: "skeleton",
    build: (g, l, f) => `Only the skeleton of a ${g.prompt} is left: its seams, edges and ${g.parts.replace(/^the /, "")}, drawn on the body as thin lines of ${g.material} with every panel between them cut away. The skeleton joins directly into ${l} in ${f}.`,
  },
  {
    id: "split", label: "Split", hint: "Half garment, half lingerie", prompt: "split",
    build: (g, l, f) => `The outfit is asymmetric and split down the middle. One side is ${l} in ${f}; the other side is the same shape rebuilt from a ${g.prompt} in ${g.material}, with ${g.parts}. The two halves are laced together along the centre line.`,
  },
  {
    id: "micro", label: "Micro layer", hint: "A tiny version worn open on top", prompt: "micro",
    build: (g, l, f) => `A tiny, shrunken ${g.prompt} in ${g.material}, ending high on the ribs and worn fully open, sits over ${l} in ${f}. It keeps ${g.parts} at miniature scale, and its hem is fastened straight onto the lingerie so the two are one piece.`,
  },
  {
    id: "suspended", label: "Suspended", hint: "Garment pieces hang from the garters", prompt: "suspended",
    build: (g, l, f) => `Loose fragments of a ${g.prompt} in ${g.material} hang from ${l} in ${f}, on garter straps, floating around the body like an exploded pattern: ${g.parts}, each a separate small piece with bare skin between them.`,
  },
];

/** Every set is cut for a flat male chest. */
export const LINGERIE: readonly Option[] = [
  { id: "bralette", label: "Bralette set", prompt: "a flat, unpadded triangle bralette and low rise briefs" },
  { id: "balconette", label: "Balconette set", prompt: "a shallow balconette strip lying flat on the chest and high cut briefs" },
  { id: "corselet", label: "Open corselet", prompt: "an open-front waist corselet, a narrow flat chest band and small briefs" },
  { id: "teddy", label: "Cutout teddy", prompt: "a one piece teddy with large cutouts at the waist and back" },
  { id: "strappy", label: "Strappy set", prompt: "a chest band of fine crossing straps and side-tie briefs" },
  { id: "halter", label: "Halter set", prompt: "a slim halter top that ties at the nape and brazilian cut briefs" },
  { id: "bandeau", label: "Bandeau set", prompt: "a narrow bandeau and high waisted briefs with open sides" },
];

export const TRIMS: readonly Option[] = [
  { id: "lace", label: "Floral lace", prompt: "floral lace" },
  { id: "satin", label: "Satin", prompt: "liquid satin" },
  { id: "mesh", label: "Embroidered mesh", prompt: "embroidered mesh" },
  { id: "velvet", label: "Velvet", prompt: "soft velvet" },
  { id: "ruffle", label: "Chiffon ruffles", prompt: "fine chiffon ruffles" },
  { id: "eyelash", label: "Eyelash lace", prompt: "eyelash lace with feathery edges" },
];

export const GARTERS: readonly Option[] = [
  { id: "classic", label: "Classic belt", prompt: "a classic garter belt with four straps" },
  { id: "crossed", label: "Crossed straps", prompt: "a garter belt whose straps cross over the thighs" },
  { id: "chain", label: "Fine chains", prompt: "a garter belt with fine metal chains for straps" },
  { id: "ribbon", label: "Ribbon laced", prompt: "a garter belt with ribbon straps laced through eyelets" },
  { id: "suspenders", label: "Shoulder suspenders", prompt: "garter straps that run from the shoulders down to the thighs like suspenders" },
  { id: "one_side", label: "One sided", prompt: "a garter belt on one hip only, with a ruffled band on the other thigh" },
];

export const STOCKINGS: readonly Option[] = [
  { id: "sheer", label: "Sheer", prompt: "sheer thigh high stockings with lace tops" },
  { id: "seamed", label: "Back seam", prompt: "sheer thigh high stockings with a dark seam down the back" },
  { id: "fishnet", label: "Fishnet", prompt: "fine fishnet thigh high stockings" },
  { id: "opaque", label: "Opaque", prompt: "matte opaque thigh high stockings" },
  { id: "striped", label: "Striped top", prompt: "thigh high stockings with two bands at the top" },
  { id: "patterned", label: "Vine pattern", prompt: "sheer thigh high stockings with a climbing vine pattern" },
  { id: "mismatched", label: "Mismatched", prompt: "mismatched thigh high stockings, one sheer and one fishnet" },
];

export const CHOKERS: readonly Option[] = [
  { id: "ribbon", label: "Velvet ribbon", prompt: "a velvet ribbon choker" },
  { id: "lace", label: "Lace", prompt: "a wide lace choker" },
  { id: "o_ring", label: "O-ring", prompt: "a slim leather choker with a metal O-ring" },
  { id: "pearl", label: "Pearls", prompt: "a tight pearl choker" },
  { id: "chain", label: "Layered chain", prompt: "a choker of layered fine chains" },
  { id: "collar", label: "Detached collar", prompt: "a detached shirt collar worn as a choker" },
  { id: "gem", label: "Gem drop", prompt: "a thin choker with a single gem drop" },
];

export const EARRINGS: readonly Option[] = [
  { id: "hoops", label: "Hoops", prompt: "slim hoop earrings" },
  { id: "drops", label: "Gem drops", prompt: "long gem drop earrings" },
  { id: "studs", label: "Studs", prompt: "a row of small studs" },
  { id: "cuffs", label: "Ear cuffs with chain", prompt: "ear cuffs joined by fine chains" },
  { id: "tassel", label: "Tassels", prompt: "silk tassel earrings" },
  { id: "cross", label: "Crosses", prompt: "dangling cross earrings" },
  { id: "single", label: "Single long one", prompt: "one long statement earring on one side only" },
];
