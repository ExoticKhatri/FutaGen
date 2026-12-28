import type { Option } from "./fields";

export const SKINS: readonly Option[] = [
  { id: "porcelain", label: "Porcelain", prompt: "porcelain", swatch: "#f6dfd0" },
  { id: "fair", label: "Fair", prompt: "fair", swatch: "#efcbb0" },
  { id: "light", label: "Light", prompt: "light beige", swatch: "#e2b48f" },
  { id: "olive", label: "Olive", prompt: "light olive", swatch: "#c99a6b" },
  { id: "tan", label: "Tan", prompt: "warm tan", swatch: "#b57d50" },
  { id: "brown", label: "Brown", prompt: "medium brown", swatch: "#8d5a36" },
  { id: "deep", label: "Deep brown", prompt: "deep brown", swatch: "#613a22" },
  { id: "ebony", label: "Ebony", prompt: "dark ebony", swatch: "#3b2318" },
];

/** `earringsOn` says where earrings go, since furry ears replace the human ones. */
export interface Ears extends Option {
  earringsOn: string;
}

const furry = (id: string, label: string, animal: string): Ears => ({
  id,
  label,
  prompt: `a pair of furry ${animal} ears on top of his head, their fur matching his hair, and no human ears`,
  earringsOn: "worn on his furry ears",
});

export const EARS: readonly Ears[] = [
  { id: "human", label: "Human", prompt: "ordinary human ears", earringsOn: "worn on his ears" },
  { id: "elf", label: "Elf", prompt: "long, slender pointed elf ears", earringsOn: "worn on his elf ears" },
  furry("cat", "Cat", "cat"),
  furry("fox", "Fox", "fox"),
  furry("wolf", "Wolf", "wolf"),
  furry("rabbit", "Rabbit", "long rabbit"),
];

export const HAIR_STYLES: readonly Option[] = [
  { id: "wolf_cut", label: "Wolf cut", prompt: "a shaggy wolf cut" },
  { id: "chin_bob", label: "Chin length bob", prompt: "a sleek chin length bob" },
  { id: "curtain", label: "Curtain bangs", prompt: "medium length with curtain bangs" },
  { id: "messy_short", label: "Messy short", prompt: "short, soft and messy" },
  { id: "long_straight", label: "Long straight", prompt: "long, straight and silky" },
  { id: "low_ponytail", label: "Low ponytail", prompt: "a loose low ponytail with strands framing the face" },
  { id: "half_up", label: "Half up", prompt: "half tied up in a small knot" },
  { id: "curls", label: "Loose curls", prompt: "loose shoulder length curls" },
  { id: "undercut", label: "Long undercut", prompt: "long on top and swept over a shaved side" },
  { id: "side_braid", label: "Side braid", prompt: "a loose side braid" },
];

export const HAIR_COLOURS: readonly Option[] = [
  { id: "black", label: "Black", prompt: "black", swatch: "#17151a" },
  { id: "brown", label: "Chestnut", prompt: "chestnut brown", swatch: "#5a3321" },
  { id: "blond", label: "Blond", prompt: "honey blond", swatch: "#d9b066" },
  { id: "ginger", label: "Ginger", prompt: "ginger", swatch: "#c05a26" },
  { id: "silver", label: "Silver", prompt: "silver white", swatch: "#d9dbe2" },
  { id: "pink", label: "Dusty pink", prompt: "dusty pink", swatch: "#d98fa8" },
  { id: "lavender", label: "Lavender", prompt: "pale lavender", swatch: "#a894d4" },
  { id: "blue", label: "Ice blue", prompt: "ice blue", swatch: "#8dbfe0" },
];

export const EXPRESSIONS: readonly Option[] = [
  { id: "shy_smile", label: "Shy smile", prompt: "a small shy smile and a warm blush, looking at the viewer" },
  { id: "bright_smile", label: "Bright smile", prompt: "a bright, happy open smile" },
  { id: "wink", label: "Wink", prompt: "a playful wink with the tip of his tongue showing" },
  { id: "pout", label: "Pout", prompt: "a playful, sulky pout with raised eyebrows" },
  { id: "flustered", label: "Flustered", prompt: "a flustered look, blushing hard and glancing to the side" },
  { id: "smug", label: "Teasing", prompt: "a teasing cat-like smirk" },
  { id: "dreamy", label: "Dreamy", prompt: "a dreamy, half-lidded gaze with softly parted lips" },
];

export const POSES: readonly Option[] = [
  { id: "hands_behind", label: "Leaning in", prompt: "leaning slightly toward the viewer with his hands behind his back and his head tilted" },
  { id: "peace", label: "Peace sign", prompt: "making a peace sign next to his cheek, one hip out" },
  { id: "cheek_hands", label: "Hands on cheeks", prompt: "resting both hands softly on his cheeks, shoulders raised a little" },
  { id: "cat_paws", label: "Cat paws", prompt: "holding both hands up in a playful cat paw gesture, one leg bent behind him" },
  { id: "finger_heart", label: "Finger heart", prompt: "showing a finger heart to the viewer, weight on one leg" },
  { id: "tucking_hair", label: "Tucking his hair", prompt: "tucking a strand of hair behind his ear, his other arm held across his waist" },
  { id: "twirl", label: "Little twirl", prompt: "caught in the middle of a light twirl, on his toes, looking back at the viewer" },
  { id: "side_sit", label: "Sitting sideways", prompt: "sitting on the floor with his legs folded to one side, leaning on one hand" },
  { id: "contrapposto", label: "Relaxed standing", prompt: "standing with his weight on one hip" },
  { id: "over_shoulder", label: "Over the shoulder", prompt: "standing turned away, looking back over his shoulder" },
  { id: "adjusting_garter", label: "Adjusting a garter", prompt: "standing with one leg forward, adjusting a garter strap" },
  { id: "touching_choker", label: "Touching the choker", prompt: "touching his choker with two fingers, chin raised" },
  { id: "hands_in_hair", label: "Hands in hair", prompt: "running both hands through his hair" },
  { id: "runway", label: "Runway walk", prompt: "walking toward the viewer like a runway model" },
  { id: "seated", label: "Seated on the floor", prompt: "sitting on the floor, leaning back on one hand with one knee raised" },
  { id: "arms_crossed", label: "Arms crossed", prompt: "standing with his arms loosely crossed and a confident half smile" },
];
