# futagen3

Generates random demon lady characters from a seed — pick traits (or randomize), build a prompt, generate the image via OpenAI or Gemini.

## Three Pillars

Every change must hold up against all three. If a change trades one off, say so explicitly rather than silently accepting the tradeoff.

1. **Performance** — very high. Avoid unnecessary re-renders, redundant API calls, or blocking work on the main thread. Prefer parallel requests over sequential ones where order doesn't matter (see `lib/image/geminiImage.ts`'s `Promise.all` fan-out for multi-image generation).
2. **Security** — tight. No hardcoded secrets. API keys live client-side only encrypted (`lib/settings/secureStorage.ts`) and are decrypted only when a server action needs them. Never log or surface a raw API key. Validate everything at the client/server boundary (`actions/*`).
3. **Maintainability** — high. Small, single-purpose files grouped by domain (see `lib/seed/`, `lib/prompt/`, `lib/image/`, `lib/settings/`). No duplicated types or magic numbers across files — extract a shared module instead. Components call `services/aiService.ts`, never `actions/*` directly.

## After building anything

Once a feature or fix is in, do a pass specifically checking it against the three pillars above (and any other real improvement you notice) before calling the task done — don't wait to be asked separately.

## Project structure

- `app/` — routes only (`page.tsx`, `layout.tsx`, `globals.css`). Exception: `app/concept/` is a design sandbox; its private `_hair/` folder holds concept-only code that the generator never imports. When a concept is built for real, its code moves into `lib/` and `components/`.
- `components/controls/` — right panel: seed editor, composition, ratio, art style, traits
- `components/controls/body/` — body panel (height slider, build + silhouette pads, bust/glutes) and the live figure
- `components/view/` — right panel: tabs, output
- `components/dock/` — bottom bar: reroll/generate/settings
- `lib/seed/` — seed engine (encode/decode, trait resolution). Seed = 1 version char + 31 chars per character: an 8-char body block first, then the list traits. Layout lives only in `config.ts`.
- `lib/body/` — body system: `model` (ranges, grids, derived metrics), `seed` (8-char block codec), `roll` (bell-curve reroll with per-control locks), `prompt` (words + numbers + scales), `math` (lerp/clamp)
- `lib/prompt/` — prompt building + AI prompt enhancement
- `lib/image/` — AI image-generation clients (OpenAI, Gemini)
- `lib/settings/` — settings constants/types + encrypted storage
- `hooks/` — React hooks (`useAppSettings`)
- `services/` — the only layer components should call into for AI calls (wraps `actions/*`, picks the configured provider)
- `actions/` — Next.js server actions (`"use server"` boundary)
- `data/`, `types/` — trait variant data and shared types
