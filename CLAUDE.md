# futagen3

Generates random demon lady characters from a seed — pick traits (or randomize), build a prompt, generate the image via OpenAI or Gemini.

## Three Pillars

Every change must hold up against all three. If a change trades one off, say so explicitly rather than silently accepting the tradeoff.

1. **Performance** — very high. Avoid unnecessary re-renders, redundant API calls, or blocking work on the main thread. Prefer parallel requests over sequential ones where order doesn't matter (see `lib/ai/image/gemini.ts`'s `Promise.all` fan-out for multi-image generation).
2. **Security** — tight. No hardcoded secrets. API keys live client-side only encrypted (`lib/storage/secureStorage.ts`) and are decrypted only when a server action needs them. Never log or surface a raw API key. Validate everything at the client/server boundary (`actions/*`).
3. **Maintainability** — high. Small, single-purpose files grouped by domain (see `lib/seed/`, `lib/prompt/`, `lib/ai/`, `lib/settings/`). No duplicated types or magic numbers across files — extract a shared module instead. Components call `services/aiService.ts`, never `actions/*` directly.

## After building anything

Once a feature or fix is in, do a pass specifically checking it against the three pillars above (and any other real improvement you notice) before calling the task done — don't wait to be asked separately.

## Project structure

- `app/` — routes only (`page.tsx` is the start page and dating feed, `her/` the demon lady generator, `layout.tsx`, `error.tsx`, `global-error.tsx`, `globals.css`, and `api/library/` for reading and deleting saved images, `api/profiles/` for reading the feed)
- `app/him/` — the femboy generator, the one exception to "routes only": while it still changes a lot, everything it has (`_generator/`: options, prompt, action, UI) stays in this folder and nothing else imports it
- `components/controls/` — right panel: seed editor, framing, ratio, art style, body, skin, traits
- `components/view/` — left panel: `flow/` (the run, phase by phase) and `library/` (saved images) tabs
- `components/dock/` — bottom bar: reroll, tabs, generate, settings (`settings/`)
- `components/dating/` — the dating page: sideways goes through one demon's pictures, up and down changes demon, her name opens the drawer with everything about her (a sheet on phones, a side panel from the `roomy` variant in `globals.css` up)
- `components/profile/` — a written profile as it is shown: `ProfileDetails` on /her, its sections also in the discover drawer
- `lib/collage/` — finds the separate photos in a Profile mode collage by its magenta lines, on raw pixels (`findPhotos`), and cuts them out (`cropPhotos`); `scripts/split-collages.ts` (`bun run split`) uses it to cut image files
- `components/ui/` — shared pieces: `layout/`, `inputs/`, `display/`
- `components/error/` — error boundary and the full-page error screen
- `lib/options/` — the generation mode (simple, character sheet, profile) and simple mode's background, both picked in the settings, the three selectors beside the seed (framing, art style, aspect ratio) and what a selection resolves to
- `lib/seed/` — seed engine (encode/decode, trait resolution). Seed = 1 version char + 40 chars per character: an 8-char body block, the list traits, then the 9-char skin block. Layout lives only in `config.ts`.
- `lib/body/` — body system: `model` (ranges, grids, derived metrics), `seed` (8-char block codec), `roll` (bell-curve reroll with per-control locks), `prompt` (words + numbers + scales)
- `lib/skin/` — skin system: `options` (bands, materials, features; each option's `from` is the lowest uncanny score it needs), `model` (a stranger pick raises the score, a lower score holds options back), `colour`, `seed` (9-char block codec), `roll`, `prompt`. One special feature at most
- `lib/prompt/` — the semi prompt: `build` fills the template, `rules` holds the fixed rules every stage shares, `modes` what each generation mode changes in them
- `lib/profile/` — her dating profile. Personality meters (`meters`, `character`) are rolled in code and the relationship is fixed; the AI makes up the rest, kink included (`prompt`, `writeCast`). `deck` deals everyone in a cast a different voice, world, kink area and share of the dirty talk library (`words`, `phrases`) so they do not repeat each other; `check` reads the finished cast and a second AI call repairs only the profiles with problems. `photoPlan` deals the collage: layout, and per photo a pose, expression, place and light that suit her personality (`moods`); `picturePrompt` adds it and her daily life to the semi prompt, with everything sexual left out. Do not import `check`, `deck`, `phrases` or `words` from browser code: they are large
- `lib/flow/` — the run itself (`run`; in Profile mode it writes her profile before the enhanced prompt, and splits and uploads the image for the feed at the end). Making images and uploading them to the library are separate phases; its phases and their status, the selection summary and the output images
- `lib/library/` — browser side of the saved images: paging, masonry, remembered PIN
- `lib/library/server/` — server side: read, save, remove, `pending` (generated images kept in memory until the upload phase asks for them, saved anyway after a minute), validation, page cache, delete PIN check
- `lib/ai/` — server only, everything about OpenAI and Gemini: `request` (the one helper every call goes through: time limit, short errors, keys kept out of the log), `keys` (which API key a request uses), `prompt/` (enhancer and its `systemPrompt`), `image/`
- `lib/cloudinary/` — server only, storage client (upload, list, delete, signing)
- `lib/dating/` — swipe maths; `server/` is the feed's storage. The flow's last phase (`actions/feed`) reads the saved image back, cuts it into its photos and stores them with the profile under the id of the library image, so deleting that image removes the demon too
- `lib/settings/` — the AI providers, the user's settings (`savedSettings` reads and writes them) and their stored API keys
- `lib/storage/` — every browser storage name in one list (`keys`), quiet storage that never throws (`safeStorage`), and encrypted storage
- `hooks/` — every React hook: `page/` (the page's own state), `library/`, `dating/`, `shared/` (not tied to a feature)
- `utils/` — small helpers that know nothing about the app: button and label classes, maths, menu placement, type guards
- `services/` — the only layer components should call into for server work (wraps `actions/*` and `app/api/*`; never rejects, see `request.ts`)
- `actions/` — Next.js server actions (`"use server"` boundary): `prompt`, `images`, `profile`, `feed`, `settings`. They run one at a time, so anything that must not wait for a generation goes through `app/api/`
- `data/`, `types/` — trait variant data and shared types
