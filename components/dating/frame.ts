/** Where a profile is shown: the whole screen on phones, a tall 2:3 card where there is room. Shared so loading doesn't jump. */
export const FEED_FRAME =
  "h-dvh w-full overflow-hidden roomy:h-[calc(100dvh-3rem)] roomy:w-auto roomy:max-w-[calc(100vw-10rem)] roomy:aspect-2/3 roomy:rounded-3xl roomy:border roomy:border-white/10 roomy:shadow-2xl roomy:shadow-black/60";

/** A control that floats over a picture. Add size, shape and place where used. */
export const GLASS_BUTTON =
  "items-center justify-center rounded-full border border-white/15 bg-black/45 text-white/85 outline-none backdrop-blur-md transition-colors not-disabled:hover:border-accent/50 not-disabled:hover:text-accent focus-visible:ring-2 focus-visible:ring-accent/60 disabled:cursor-default disabled:opacity-30";
