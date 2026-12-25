# futagen — product analysis

Date: 2026-12-25 · Scope: the whole product (UI, state, server actions, AI clients, Cloudinary storage, config, tooling) · Method: reading the code. **Nothing here was measured** (no bundle analysis, Lighthouse run or React Profiler session). Items that need a measurement before work starts say so.

Next.js notes below were checked against the docs shipped in `node_modules/next/dist/docs` (this is Next 16: `middleware` is now `proxy`, `reactCompiler` and `cacheComponents` exist).

---

## 1. Summary

The code is in good shape for its size: ~115 tracked files, none over 300 lines, a clear `lib/` · `hooks/` · `services/` · `actions/` split, strict TypeScript, and a real server-side input boundary for the metadata that gets stored. The weak spots are not style problems. They are:

1. **The server actions have no access control**, so anything that can reach a deployed copy can list and delete the library and spend your server-side API keys. (S1)
2. **A thrown server action leaves the UI stuck in "running"**, with Generate disabled until reload. (Q5)
3. **Generated images travel to the browser as base64**, up to 10 at a time, even after they were already saved to Cloudinary. (P1)
4. **There are no tests, no CI and no security headers.** (T1, T2, S3)
5. **The Settings modal is not accessible** (no dialog semantics, no focus handling, unlabeled icon buttons). (A1)

If the app only ever runs on your own machine, S1–S3 drop to "nice to have". Everything else still applies.

### Scorecard (my judgement from reading, not a measurement)

| Area | State | Biggest gap |
| --- | --- | --- |
| Security | Fair for local use, weak if public | No auth / rate limit / headers |
| Performance | Good UI, heavy payloads | Base64 images, no timeouts, whole-page re-renders |
| Accessibility | Uneven | Modal, live announcements, tiny text, reduced motion |
| Code quality | Good | Provider duplication, SeedEditor sync loop, dead code |
| Reliability | Fair | Unhandled action failures, silent partial failures |
| Testing / tooling | None | 0 tests, 0 CI, no formatter |

### What is already good (keep it)

- `lib/library/validateMeta.ts` rebuilds the stored metadata from known fields only, with size caps. UUID and cursor patterns are checked before any Cloudinary call (`actions/library.ts`).
- Cloudinary access is REST-only with signed uploads, request timeouts (`API_TIMEOUT_MS`), a record size cap and mime/size checks before upload (`lib/library/saveGeneration.ts`).
- Saving never discards generated images; failures are reported next to the result.
- API keys are never logged by the app code, `.env*` is git-ignored, and `checkEnvKeyAvailability` returns booleans only.
- Gemini multi-image requests run in parallel; the generate+save step happens in one server round trip.
- The body, seed and prompt logic is pure and separated from React, which is exactly what makes it testable (see T1).
- No `dangerouslySetInnerHTML`, `innerHTML` or `eval` anywhere outside the sandbox.

---

## 2. Priority roadmap

Effort: **S** under 1 hour · **M** half a day · **L** a day or more.

### Do first (high value, low effort)

| ID | Change | Effort |
| --- | --- | --- |
| Q5 | Wrap every action call in `try/finally` so a thrown error ends the phase as "error" | S |
| P2 | Add `AbortSignal.timeout` to the OpenAI/Gemini calls | S |
| S2 | Cap prompt length and image count on the server | S |
| A6 | Honour `prefers-reduced-motion` | S |
| P7 | Fix the unused Geist Sans font (use it or drop it) | S |
| Q3 | Delete dead code and stale comments/docs | S |
| T4 | Add `.env.example` and a README | S |
| A2 | Announce generation status and errors to screen readers | S |
| P6 | Cap the log at ~200 entries | S |

### Next (real improvements)

| ID | Change | Effort |
| --- | --- | --- |
| A1 | Rebuild Settings as a real dialog | M |
| P1 | Return Cloudinary URLs instead of base64 after a successful save | M |
| S1 | Gate the app with a `proxy.ts` passphrase (needed before any public deploy) | M |
| S3 | Security headers + a CSP | M |
| T1 | Vitest for the pure modules | M |
| T2 | CI: lint + typecheck + test + build | S |
| Q1 | One provider registry instead of four near-identical actions | M |
| P5 | Cache the library list and invalidate on save/delete | M |

### Later (bigger or optional)

| ID | Change | Effort |
| --- | --- | --- |
| Q2 | Make `SeedEditor` fully controlled; remove ref + sync effects + StrictMode hack | M |
| P3 | Enable the React Compiler (or add memo boundaries) after profiling | S–M |
| P4 | Derive trait titles with `useMemo` instead of an effect pushing state up | M |
| S4 | Non-extractable key in IndexedDB for stored API keys | M |
| P9 | Keep `app/concept` out of production builds | S |
| T3 | Playwright smoke tests with mocked actions | L |

---

## 3. Security

### S1 — Server actions are public endpoints with no access control · High if deployed publicly

**Evidence.** `actions/library.ts` (`listLibraryPage`, `getLibraryRecord`, `deleteLibraryImage`) and `actions/generate_and_save.ts`, `actions/enhance_prompt_*.ts` check only input *shape*. They never check *who is calling*. The generation actions also fall back to server env keys: `clientApiKey?.trim() || process.env.OPENAI_API_KEY` (same pattern in four files).

**Why it matters.** A Server Action is an HTTP POST endpoint. Next compares the `Origin` header to the host as CSRF protection, but its own docs state that requests **without an `Origin` header bypass that comparison**, so it is not authentication. Anyone who can reach a deployed instance can page through every saved image, delete them, or generate images on your OpenAI/Gemini bill using the env keys.

**Fix.**
- Add `proxy.ts` (Next 16's renamed middleware) that requires a shared passphrase or HTTP Basic credential for everything, and sets a signed, HttpOnly, SameSite=Strict session cookie.
- Re-check the cookie *inside* each action too. Proxy can be skipped by direct routing mistakes, and defence in depth is cheap here.
- In production, use env keys only for authenticated sessions.
- If the app is meant to stay local-only: say so in the README and don't deploy it; bind to localhost.

### S2 — No cost or abuse limits · Medium

**Evidence.** `clampImageCount` allows 1–10 images, and the OpenAI client always requests `quality: "high"` (`lib/image/openaiImage.ts`). The `prompt` and `semiPrompt` arguments have no length limit (only the stored *metadata* is capped at 20,000 chars). There is no rate limit.

**Fix.**
- Reject prompts over a fixed length (e.g. 12,000; OpenAI's own limit is far higher, so this is a cost guard, not an API requirement).
- Add a small per-session limiter (in-memory is enough for one instance; use a shared store if you scale out).
- Optional: a daily image budget in config.

### S3 — No security headers or CSP · Medium

**Evidence.** `next.config.ts` has no `headers()`. Nothing sets CSP, `X-Content-Type-Options`, `Referrer-Policy`, frame protection or `Permissions-Policy`.

**Fix.** Add a `headers()` block in `next.config.ts`:
- `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`.
- CSP with `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`, `connect-src 'self'`, `img-src 'self' data: blob: https://res.cloudinary.com`.
- Next's nonce approach requires fully dynamic rendering, which conflicts with `cacheComponents`. So `script-src` will probably need `'unsafe-inline'`. The rest of the policy is still worth having. Test in the browser; the dev server also needs `'unsafe-eval'`.

### S4 — "Encrypted" API keys are obfuscation · Medium (honesty + hardening)

**Evidence.** `lib/settings/secureStorage.ts` stores the AES-GCM key in localStorage next to the ciphertext, and says so in its own header comment. The Settings modal says "Keys are encrypted before they're saved to this browser."

**Why it matters.** Anything that can read localStorage (an extension, a synced profile, an XSS bug) gets both halves. The code comment is honest; the UI text overpromises.

**Fix (pick one).**
- Reword the UI: "Stored in this browser only."
- Better: generate the key as a **non-extractable** `CryptoKey` and keep it in IndexedDB (structured clone supports it). A script on the page can still *use* it, but nothing can copy the key material out, which defeats passive storage leaks.
- Offer a "don't remember" option that keeps the key in memory/sessionStorage only.

### S5 — Upstream error text is echoed to the browser and logged in full · Low

**Evidence.** `openaiImage.ts`, `geminiImage.ts`, `promptEnhancer.ts`, `geminiText.ts` log the full `errorText` and return its first 300 characters to the client. Provider error bodies can include a partial key ("Incorrect API key provided: sk-…abcd"), account or org names, or quota details.

**Fix.** Map statuses to friendly messages (401 → "API key rejected", 429 → "Rate limited, retry shortly", 5xx → "Provider error"), keep the detailed body in server logs only, and strip anything key-shaped before logging.

### S6 — Library images are public URLs · Low (known, by design)

Images are unguessable UUIDs on public Cloudinary URLs, but `listLibraryPage` enumerates them (see S1). If privacy matters, upload as `type: authenticated` and serve signed, expiring URLs.

### S7 — Stored records are trusted when read back · Low

`lib/cloudinary/library.ts` `fetchRecord` checks only `id` and `prompt`. Run the same field validation used on write (`validateMeta.ts`) on read, in case the Cloudinary account is ever shared or written to by something else.

### S8 — Dependency and repo hygiene · Low

- `package.json` has an `ignoreScripts` array that is not a real npm/bun field (`trustedDependencies` is the real one). Remove it to avoid false confidence.
- Add Dependabot/Renovate and a `bun audit` step in CI.
- `app/concept` is a routable page in production (see P9).

---

## 4. Performance

### P1 — Images travel as base64 even after they are saved · High

**Evidence.** `actions/generate_and_save.ts` returns `images[]` (base64) plus the save outcome. `useGeneration` keeps them in state, and `OutputTab`/`FlowView` render `data:` URLs. Up to 10 images at several MB each, +33% base64 overhead, held in memory and in the DOM.

**Fix.** After a successful save, return Cloudinary URLs (full + a `w_1024,f_auto,q_auto` display variant) and render those. Return base64 only for images whose save failed. Benefits: much smaller server-action responses, lower browser memory, CDN caching, automatic WebP/AVIF. `saveOne` already has the uploaded URL in `uploaded`.

### P2 — OpenAI/Gemini calls have no timeout or retry · Medium

**Evidence.** The Cloudinary client uses `AbortSignal.timeout(API_TIMEOUT_MS)`. The four AI fetches (`openaiImage.ts`, `geminiImage.ts`, `promptEnhancer.ts`, `geminiText.ts`) have none.

**Fix.** Add `AbortSignal.timeout` (about 60 s for text, 180 s for images, as config constants). Retry once with backoff on 429/5xx. If you deploy to a serverless host, also export `maxDuration` from the route that runs the action (Next's route segment config).

### P3 — Every seed change re-renders the whole page · Medium (measure first)

**Evidence.** All state lives in `app/page.tsx`. Body sliders write the seed on every pointer move; `ControlsPanel`, `ViewPanel` and `Dock` are not memoized (the only `memo(` in the app is the library tile).

**Fix.**
1. Profile one slider drag in React DevTools. If renders are cheap, stop here.
2. Otherwise the least effort is `reactCompiler: true` in `next.config.ts` plus `babel-plugin-react-compiler` (the docs describe it as removing most manual memoization). The project already lints with the compiler's rules, so the code is likely compatible.
3. Fallback: wrap the three panels in `memo` and keep callback props stable.

### P4 — Trait titles flow up through an effect · Medium

**Evidence.** `TraitGrid` computes resolved traits/titles for all characters and pushes them to the parent in a `useEffect` (`TraitGrid.tsx`, around line 140). The page stores them in state, which triggers a second render pass on every change. Three of the four callback props (`onResolvedTraits`, `onResolvedAllTraits`, `onResolvedAllTitles`) are not used by the only caller.

**Fix.** Compute titles as a pure function of the seed (`useMemo` in `useCharacterSeed`) and pass them down. Delete the effect, the state in `page.tsx` and the three dead props. This also removes a derived-state-via-effect pattern.

### P5 — The library is refetched on every open · Medium

**Evidence.** `useLibrary` loads on mount and `LibraryTab` unmounts when you switch tabs. Cloudinary's Search/Admin API is rate-limited per hour on lower plans.

**Fix.** Keep the loaded list in a provider (or a cache keyed by cursor) and invalidate it only after a save or delete. With `cacheComponents` on, a `'use cache'` function with a cache tag, invalidated from the save/delete actions, is the framework-native version.

### P6 — The log grows without limit · Low

Every reroll adds a log row, forever. Cap `logs` at about 200 in `useGeneration` (drop the oldest). Virtualization is not needed at that size.

### P7 — Geist Sans is downloaded but unused · Low

**Evidence.** `app/layout.tsx` loads Geist Sans and Geist Mono, but `app/globals.css` sets `body { font-family: Arial, Helvetica, sans-serif }` and `--font-sans` is never used by a class. Geist Mono is used (about 27 places).

**Fix.** Either `font-family: var(--font-sans)` on the body (the likely intent) or remove Geist Sans from the layout.

### P8 — Gemini fan-out is uncapped · Low

Ten images means ten parallel requests, which will hit provider rate limits. Cap concurrency at about 4 and queue the rest. Also report partial results (see Q6).

### P9 — The concept sandbox ships with the app · Low

`app/concept/` is about 1,700 lines in 19 files and is a live route in production. Return `notFound()` unless `NODE_ENV !== "production"`, or move it to a branch until it becomes real.

---

## 5. Accessibility

### A1 — Settings modal is not a dialog · High

**Evidence.** `components/dock/SettingsModal.tsx`:
- plain `div` overlay: no `role="dialog"`, `aria-modal`, or `aria-labelledby`;
- focus is not moved into the modal, not trapped, and not restored on close;
- Escape does nothing; only a backdrop click closes it;
- the close (X) and show/hide-key buttons have no accessible name;
- the API key labels are `<span>`s, not `<label>`s tied to their inputs;
- "Saved" is not announced; the `setTimeout` that closes it is never cleared.

**Fix.** Use the native `<dialog>` with `showModal()`: it provides the focus trap, Escape, inert background and top-layer for free. Add `aria-label`s, real `<label htmlFor>`, and `role="status"` for the saved message.

### A2 — Progress and errors are silent for screen readers · Medium

The Output progress list, the generation error and the Flow statuses change visually only. Wrap the Output state in `role="status" aria-live="polite"` and the error in `role="alert"`. The log icon's red "error" dot (`IconPill` badge) needs an `sr-only` text.

### A3 — Tabs are not complete tab widgets · Medium

`IconPill` uses `role="tablist"`/`role="tab"` but has no `tabpanel`, `aria-controls`, or arrow-key navigation. The Dock uses `aria-pressed` buttons. Either implement the tabs pattern fully (roving tabindex + panels) or make them plain toggle buttons and drop the tab roles. Half a pattern is worse than none.

### A4 — Focus indicators are inconsistent · Medium

`focus-visible` styles exist in only a few places (Dock, body controls, library tile). `outline-none` is used on the seed textarea, trait dropdown and API key input with no replacement (`SeedEditor.tsx`, `TraitDropdown.tsx`, `SettingsModal.tsx`). Keyboard users lose their place. Add a shared focus ring utility and use it everywhere.

### A5 — Text is very small · Medium

About 32 uses of `text-[9px]` / `text-[10px]` for labels and states, and the muted colour is used for meaningful text. The colour contrast itself is acceptable (muted on the dark surface is roughly 5:1 by my estimate), but 9–10 px is hard to read and rem-based zoom helps little at that size. Set a 11–12 px floor for anything that carries meaning; keep 9 px only for decorative micro-labels.

### A6 — No reduced-motion handling · Medium

No `prefers-reduced-motion` rule exists anywhere. Spinners, pulses, the carousel's smooth scroll, hover scaling and fades all run for everyone. Add one global media query that shortens transitions and disables the scale/pulse effects.

### A7 — Global scrollbars are hidden · Low

`globals.css` sets `scrollbar-width: none` on `*`. Nobody can see scroll position or that more content exists. The opt-in `.custom-scrollbar` already exists; make a thin themed scrollbar the default and hide it only where a fade replaces it.

### A8 — No landmarks or h1 · Low

`app/page.tsx` is `div`s only. Add `<main>`, a visually hidden `<h1>` ("futagen"), and make sure panel headings step down from it.

### A9 — Focus is lost when views swap · Low

Opening a library image unmounts the grid; going back does not restore focus to the tile. On open, focus the detail heading; on back, refocus the tile that was open. Same for the Flow cards' collapse buttons if their content moves.

### A10 — The 2-D body pad is one slider · Low

`XYPad` exposes a single `role="slider"` for two dimensions. Screen reader users hear one value. Provide two linked sliders (or `aria-roledescription="2D slider"` with both values in `aria-valuetext`, which it partly does already).

---

## 6. Code quality and maintainability

### Q1 — Four near-identical actions plus branching in the service · Medium

**Evidence.** `enhance_prompt_openai.ts`, `enhance_prompt_gemini.ts`, `generate_image_openai.ts`, `generate_image_gemini.ts` all repeat the "client key or env key, else error" logic. `services/aiService.ts` branches on provider again. Action names are domain-specific (`generateDemonLadyImage`), which will not scale to other creature types.

**Fix.**
- `lib/ai/providers.ts`: a registry `{ openai: { enhance, generate }, gemini: { enhance, generate } }`.
- One `resolveApiKey(provider, clientKey)` helper.
- One `actions/ai.ts` exposing `enhancePrompt(provider, …)` and `generateAndSaveImages(provider, …)`; delete the four wrappers. Adding a third provider becomes one file.
- `lib/env.ts`: one place that reads and validates env vars (`OPENAI_MODEL`, `GEMINI_IMAGE_MODEL`, Cloudinary keys…) with defaults. Today the names are scattered.

### Q2 — `SeedEditor` has two sources of truth · Medium

**Evidence.** It keeps `internalSeed` state *and* syncs from the `currentSeed` prop with a ref-diff effect, exposes `triggerRandomize` through `forwardRef`/`useImperativeHandle`, auto-randomizes in an effect on mount, and the seed log needs a 100 ms coalescing hack because React StrictMode runs that first randomize twice.

**Fix.** Make it a controlled component (`value`/`onChange`). Move "reroll" into `useCharacterSeed` (`reroll()` sets the seed and records the log entry). The Dock calls `character.reroll()` directly, so the ref handle, both sync effects and the coalescing hack can go. Produce the first seed once in the hook after mount.

### Q3 — Dead and stale code · Low (quick win)

- `lib/settings/appSettings.ts`: `RATIO_PRESETS`, `DEFAULT_LEFT_PERCENT`, `LEFT_PERCENT_STORAGE_KEY` are unused (leftovers from a removed split view).
- Stale comments: "see lib/secureStorage.ts" (it is `lib/settings/secureStorage.ts`), "used by SplitView", "shared by the server action and the CLI scripts" (no scripts exist).
- `todo.md` and `models.md` still refer to `lib/openaiImage.ts` (now `lib/image/openaiImage.ts`) and list items already done.
- `hooks/useAppSettings.ts` re-exports `AppSettings` "so existing imports keep working"; update the one importer (`SettingsModal`) and drop it.
- Both image clients re-export `GeneratedImage`/`GenerateImageResult`; import from `lib/image/types` directly.
- `utils/useClipboard.ts` is a hook living outside `hooks/`.

### Q4 — Latent seed bug: disabled special slot · Medium

**Evidence.** In `lib/seed/config.ts` the third special slot is `enabled: false`, but `getNumSpecialTraits` returns `parseInt % 4` (can return 3). A seed can therefore claim three special traits while only two slots are shown. Previously noticed, not yet fixed. Derive the modulus from the number of enabled slots (`enabledCount + 1`) and add a test that covers every seed character.

### Q5 — A thrown server action leaves the UI stuck · High (reliability)

**Evidence.** In `hooks/useGeneration.ts`, `generatePrompt(...)` and `generateImages(...)` are awaited with no `try/catch`. Server actions *throw* on network loss, body-size limits, deployment timeouts or serialization errors. When that happens, `setRun(..., "running")` is never followed by `done`/`error`, so `isGenerating` stays true: Generate and Settings stay disabled, the Output tab shows progress forever, and only a reload recovers.

**Fix.** Wrap each phase in `try { … } catch (e) { setRun("error", message) } ` and make sure the flow always ends in `done` or `error`. Add a test with a rejecting action.

### Q6 — Partial results fail silently · Medium

`requestGeneratedImage` (Gemini) drops failed images and returns only the successes with `error: null`. Ask for 4, get 2, no message. Return a `warnings`/`failed` count and surface "2 of 4 generated" in the Output tab and the log. The same applies to partial library saves (already reported, which is good).

### Q7 — `useGeneration` does too many jobs · Low

173 lines holding the log, the phase runs, the prompt call, the image call and the save outcome. Extract `useLog` (entries, `logSeed`, `clearLogs`, `pushLog`, the cap from P6) and keep `useGeneration` for the phases. Also extract `useSelection` from `page.tsx` (composition / ratio / art style state, `resolveSelection`, requirements, semi prompt) so the page is only wiring.

### Q8 — Smaller items · Low

- `useClipboard`: `navigator.clipboard.writeText` can reject (insecure context, permission); no `try/catch`, and its `setTimeout` is not cleaned up.
- `getAspectRatio` and model names/URLs/`API_REVISION`/`quality: "high"` are hard-coded in the clients; move to `lib/ai/config.ts` (the `todo.md` plan for quality/size/format selectors needs this anyway).
- TraitGrid carries multi-character machinery (`activeCharacterIndex`, `allCharacters`) while `CHARACTER_COUNT` is `MIN_CHARACTERS`. Decide whether multi-character is coming; if not, simplify.
- Add Prettier (and a `format` script); formatting is currently by hand.

---

## 7. Testing, tooling and documentation

### T1 — There are no tests · High (and against your own rules: 80% target)

The best return is on the pure modules, which need no DOM or mocks:

| Module | What to assert |
| --- | --- |
| `lib/seed/seedEngine.ts`, `reroll.ts` | encode/decode round-trip; locks are respected; every seed character is handled (catches Q4) |
| `lib/body/*` (`model`, `seed`, `roll`, `prompt`) | codec round-trip; ranges clamp; derived metrics; words+numbers+scales present |
| `lib/library/validateMeta.ts` | rejects oversized, wrong-typed, extra fields; accepts a valid sample |
| `lib/library/masonry.ts` | the cases already run in this session: first row left→right, stable on append, zero sizes |
| `lib/cloudinary/signing.ts` | SHA-1 signature against Cloudinary's documented example; context escaping |
| `lib/prompt/rules.ts`, `promptBuilder.ts` | the requirements block and art-style sentence (the earlier "style dropped" bug) |
| `lib/flow/phases.ts`, `hooks/useFlowPlan.ts` | rejects unknown ids from storage |
| `hooks/useGeneration.ts` | with mocked services: blocked phases skipped; a rejected action ends in "error" (Q5) |

Use Vitest. Then Playwright smoke tests with mocked actions (the headless-Edge scripts used during development are a starting point).

### T2 — No CI · Medium

Add one GitHub Actions workflow: install (bun), `eslint`, `tsc --noEmit`, tests, `next build`. Also add `typecheck` and `test` scripts to `package.json` (only `lint` exists; `npx tsc` does not run in this setup, the project uses `node node_modules/typescript/bin/tsc`).

### T3 — No end-to-end tests · Medium

Playwright smoke tests with the server actions mocked: reroll updates the seed, blocking a phase skips it, the Library masonry renders and opens a detail, Settings opens and closes with the keyboard (covers A1). The headless-Edge scripts written during development already do most of the clicking and can be ported.

### T4 — No `.env.example` or README · Medium

The required variables are only discoverable by reading code: `OPENAI_API_KEY`, `GEMINI_API_KEY`, optional `OPENAI_MODEL`, `OPENAI_IMAGE_MODEL`, `GEMINI_MODEL`, `GEMINI_IMAGE_MODEL`, and `CLOUDINARY_CLOUD_NAME` / `_API_KEY` / `_API_SECRET`. Add `.env.example` (no values) and a short README: what it is, how to run it, the env table, and "local-only unless you add S1".

### T5 — Logging · Low

`console.error` in server code is fine for now. If you deploy, move to one structured logger and a request id so a failed generation can be traced.

---

## 8. Product ideas (optional, not analysis findings)

- Download / copy-prompt / "regenerate with this seed" on each output image.
- Persist the seed history (it is in memory only) and let you star seeds.
- Library: delete several at once, filter by style or composition, search by seed.
- Cancel a running generation (the result can be ignored client-side even if the provider call cannot be aborted).
- A cost hint next to Generate (image count × quality).
- Show the same seed in two art styles side by side.

---

## 9. What I did not check

- Bundle size, Lighthouse scores, render timings, memory use with 10 images. All performance items are from reading code; P1, P3 and P5 should be confirmed with a measurement before and after.
- Real provider behaviour for errors/timeouts (no real generations were run, to avoid cost).
- Cross-browser behaviour beyond headless Edge, and real screen-reader testing.
- Whether the Cloudinary plan's rate limits are tight enough for P5 to matter.
