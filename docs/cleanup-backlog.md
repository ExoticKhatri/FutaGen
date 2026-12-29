# Cleanup backlog

Things we decided to leave for later while auditing the app file by file. This file is the single list.

**How it works**

1. Before auditing a file, read its section here. Those items go into the change list for that file, together with whatever the audit finds.
2. When a file's changes are done, tick its items (`[x]`) and move the file to "Audited". A file is only audited when its section has no open items.
3. A file that is created (or edited) as a side effect of another file's audit goes in "Created or changed while auditing", not in "Audited". It gets its own review later.
4. A new deferral goes in the section of the file it belongs to (or "Cross-cutting" if it spans many), with a one-line reason.
5. `docs/product-analysis.md` is the broad reference (S/P/A/Q/T ids below point into it). It is not a to-do list.

## Audited (no open items)

| File | Notes |
|---|---|
| `app/layout.tsx` | title and description; Geist Sans dropped (Arial body); `viewport` theme-color and dark color-scheme |
| `app/globals.css` | fonts with fallbacks, dark color-scheme, baseline focus ring and selection colour, reduced-motion block, hidden scrollbars kept (two rules for older browsers) |
| `app/page.tsx` | page wiring split into hooks; GeneratorApp and SplitLayout merged in |
| `app/error.tsx`, `app/global-error.tsx`, `components/error/` (`ErrorBoundary`, `PageError`) | Next's `retry` and `catchError`; preview, controls and settings each fail on their own; reload offered when a retry fails; "Start with a new character" drops the saved seed; error details are never shown; mono font has a fallback when the layout is gone |
| `components/controls/SeedEditor.tsx` | canonical uppercase seed, caret/paste handling, a11y, copy, counter |
| `components/controls/FramingSelector.tsx` | renamed from CompositionSelector; ids, labels, stored key `framing` |
| `components/controls/RatioSelector.tsx` | typed `AspectRatioId`, server-side validation |
| `components/controls/ArtStyleSelector.tsx` | full-width dropdown with a description per style; typed `ArtStyleId` end to end, validated on the server, remembered between visits |
| `components/controls/BodyModifier.tsx` | renamed from BodyPanel; one memoised component per control with stable callbacks (`changeBody` reads the latest seed inside the update); labels, ticks and aria text in `lib/body/controls.ts`; `LockableBlock` and `TwoUp` shared; unused metrics removed; pad gets a role description and keyboard hint |
| `components/controls/TraitGrid.tsx` | display only; seed rules moved to `lib/seed/traits.ts`; independent special slots (`ZZ` = off), no duplicates, short-seed write fixed; one memoised field per trait; codes shown as stored |
| `components/controls/ChoiceGroup.tsx` | shared radio group and button for framing and ratio; arrow keys; lines up with the seed box through `Section`'s `aligned` |
| `components/controls/ControlsPanel.tsx` | `output` prop for framing/ratio/art style; sections use one `Section` component; shared `SEED_LENGTH`; panel children memoised, stable reroll and generate callbacks; disabled seed box class fixed. Top row stays inline by choice |
| `components/dock/Dock.tsx` | glass pill; one `DockButton`; labelled toolbar with arrow keys; 44px buttons on phones; page padding so it never covers controls; blocked Generate opens the flow; Ctrl+Enter. Settings stays disabled while generating by choice |
| `components/dock/DockButton.tsx` | the one dock button, split out of `Dock` |
| `components/dock/settings/` (`SettingsModal`, `ApiKeyField`, `ImageCountSlider`, `ProviderPicker`) | native modal dialog named by its visible title; safe backdrop; save states and errors; Enter saves; one `PROVIDERS` list; env check through `services/settingsService.ts` |
| `components/view/flow/FlowTab.tsx` | the Flow view is now the whole tab (log and output views removed); an open image covers it without unmounting; focus returns to the thumbnail |
| `components/view/flow/FlowView.tsx` | earlier images stay visible; finished and failed runs open their card; enhancement failure explained; results from an earlier selection marked; errors announced |
| `components/view/flow/PhaseCard.tsx` | status, name and switch on the left, copy and collapse on the right; labelled status icon; larger touch areas |
| `components/view/flow/ImageCarousel.tsx` | download; Escape closes; arrow keys move once; respects reduced motion; larger dot and arrow targets |
| `components/view/flow/ImageGrid.tsx` | thumbnails and save result, split out of `FlowView` |
| `components/view/library/LibraryTab.tsx` | dock button closes the detail; previous/next; focus returns to the tile; loading and errors announced; memoised |
| `components/view/library/LibraryDetail.tsx` | resized preview that opens the original when clicked, download, use-this-seed, arrow keys and Escape, records fetched once |
| `components/view/library/DeleteControls.tsx` | delete needs a PIN, checked on the server against `LIBRARY_DELETE_PIN_HASH`; remembered encrypted once accepted |
| `components/view/library/MasonryGrid.tsx`, `MasonrySkeleton.tsx` | columns follow the panel width; broken thumbnails show a placeholder; placeholder in its own file |
| `components/view/library/PromptBlock.tsx` | unused `tone` prop removed; `CopyButton` does the copying |
| `components/view/ViewPanel.tsx` | Flow tab kept while hidden (cards, scroll); errors stay inside the panel; loading placeholder; takes `view` as one object; panel padding defined once |
| `hooks/library/` (`useLibrary`, `useLibraryRecord`), `lib/library/pages.ts` (+ test) | list kept between visits and refreshed in the background; new images appear while the Library is open (checked again after 12 seconds); "Next" in the detail view loads older pages; details have a Retry; no repeated images; one call removes an image and its details; the rules for an arriving page are pure and tested |
| `hooks/page/` (`useAppSettings`, `useCharacterSeed`, `useFlowPlan`, `useGeneration`, `useGeneratorDraft`, `useViewNavigation`) | the run itself moved to `lib/flow/run.ts`; a second press can't start a second paid run; an unexpected error always ends the run; missing images are reported with the reason; a changed ratio marks the image as old; Generate waits for a complete seed; the browser asks before leaving during a run; locks survive a reload; a half-failed settings save shows what was really stored |
| `hooks/shared/` (`useAfterMount`, `useClipboard`, `useDismiss`, `useLeaveWarning`, `useMenuPlacement`, `usePersistedChoice`, `useStableCallback`, `useSubmitShortcut`, `useToggleSet`) | menus stay on the screen sideways too and are placed again when the window changes; a failed copy says so, and the backup copy keeps focus; Ctrl+Enter is ignored inside a form (the delete PIN); Escape handled in one place; React's `useEffectEvent` inside effects. The backup copy is untested on a real phone |
| `lib/` (every file, + tests) | current text models (`gpt-6-luna`, `gemini-3.8-flash`); a failed enhancement and a failed upload are tried once more; refusals and empty accounts explained; the server works out traits, body and labels from the seed itself; a locked empty special slot stays empty; provider clients take one object; internals no longer exported. Decided: seeds keep picking by list length, so new variants may change older characters |
| `components/ui/display/` (`Block`, `Empty`, `Note`, `PromptText`, `Rows`) | long prompts and values wrap; errors in normal text with a `danger` option; cut-off value has a tooltip; unused tone removed; named prop types; shared label class and row type |
| `components/ui/inputs/` (`Dropdown` + `DropdownMenu`, `SliderSelector`, `GraphSelector`, `LockableBlock`, `Switch`, `CopyButton`) | bigger touch target on sliders and the switch; left button only on the pad; no false selection; keyboard focus styles; copy button owns its copying; typed dropdown values; menu in its own file. Firefox thumb not checked in Firefox |
| `components/ui/layout/` (`Section`, `SectionTitle`, `TwoUp`, `ScrollFade`) | `aligned` option replaces a repeated class string; `titleId`; one blur layer per edge (was three); `TwoUp` brings its own container; prefixed mask dropped (Safari before 15.4 loses the soft edge). No headings added: left out on purpose |
| `actions/` (`prompt`, `images`, `settings`), `services/aiService.ts` | one prompt action for both providers; short error messages with details kept in the server log; the library is read by plain GET requests so it never waits for a generation; the saved prompt, ratio and provider are the ones really used; the services never reject. Decided: the actions stay open, because the product is hosted without AI keys; prompts get no length limit |
| `app/api/library/` (`route`, `[id]/route`, + tests), `lib/library/server/{read,remove,respond,pageCache}.ts` (+ tests) | reads and PIN-protected delete; list remembered on the server for 30 seconds and cleared on save or delete; details kept in the browser for a day; 404 for missing details; an expired page marker (410) restarts the list by itself. Who may read the library is still open, see below |
| `services/` (`aiService`, `libraryService`, `settingsService`, `request`, + tests) | never reject, through one helper; a lost generation warns that the images may still be saved; an unreadable saved key says so; library requests stop after 70 seconds and check the shape of the answer |
| `utils/` (`buttons`, `labels`, `math`, `placement`, `guards`, + tests), `hooks/library/useColumnCount.ts` | switched-off buttons no longer light up under the mouse; the two text buttons share one base; `clamp` and `isObject` used instead of hand-written copies; the dock no longer sets two disabled opacities on Generate |
| `types/` (`choice`, `flow`, `library`, `output`, `row`, `traits`) | unused types from the old generate flow deleted; `data.ts` merged into `traits.ts`; a trait is now just a title and its seed `code`; one `Choice` type for every id and label pair |

## Created or changed while auditing, not audited themselves

These came out of an audit as a side effect (new shared modules, or a file edited for another file's sake). Writing or touching them is not an audit. Each gets its own review later, and its own row moves up to "Audited" when done.

| File | Why it exists | To review |
|---|---|---|
| `lib/body/body.test.ts`, `vitest.config.mts` | first tests (seed round-trip, cell lookup, roll locks, metrics); `bun run test` | add tests for the other pure `lib/` modules (T1) |

## New features, not audited yet

- [ ] The skin modifier (2026-12-28): `lib/skin/`, `hooks/page/useSkin.ts`, `components/controls/{SkinModifier,SkinFeature,ColourBackdrop}.tsx`, and the new options of `SliderSelector` (`colours`) and `GraphSelector` (`backdrop`, `dotColour`). Not yet tried with a real generated image.
- [ ] The old skin list (`data/demonlady/skin.ts`) and its 2 seed characters are switched off but still there. Removing them changes the seed length again.
- [ ] Dating page (2026-12-28), UI only: `app/page.tsx`, `components/dating/`, `hooks/dating/`, `lib/dating/`. Still to do: generate a Profile image per character and cut its 5 to 7 photos apart (free layout, each enclosed by magenta #FF00FF lines, rules in `lib/prompt/modes.ts`), real names and bios.
- [ ] Generation modes (2026-12-28): `lib/options/mode.ts`, `lib/prompt/modes.ts`, `components/dock/settings/ChoicePicker.tsx`. Character sheet and Profile not yet tried with a real generated image.

## Not audited yet

Nothing: every folder is audited. What is left is the open items below. `data/` is only the trait lists: no audit needed.

## Open items by file

### Cross-file: z-index scale
- [ ] The dropdown menu uses `z-50` to sit above the phone dock (`z-40`); a shared z-index scale would replace these hand-picked numbers.

### Text size tokens (decided: leave alone for now)
- [ ] 9/10/11px text is set by hand in each component (the caps label recipe is shared now, in `utils/labels.ts`). The user chose to leave them; revisit only if text size (A5) is tackled.
- [ ] `--accent-glow` is used as a raw `var()` in arbitrary shadows; a named shadow token would be tidier (low value).

### `components/ui/inputs/SliderSelector.tsx`
- [ ] Handle size set to 14px for Firefox to match the other browsers, but not checked in Firefox. Touch sizes were checked with emulation, not on a real phone.

### `components/controls/BodyModifier.tsx`
- [ ] Re-measure the slider cost (body controls and trait fields now re-render only when their own value changes).
- [ ] 2-D pad is still one slider element (A10); it now has a role description and a keyboard hint, a two-slider split is optional.
- [ ] A seed shorter than the body block decodes the missing characters as 0 (height 4'0"); the editor's 32/32 counter already flags short seeds.

### Server-action calls without a catch (done)
- [x] With the network blocked, the browser logs uncaught promise errors. Env-key check and every library call are now caught.

### `lib/prompt/*`
- [ ] The label "Head to Waist" now appears in the prompt text in place of "Head to Hips" (the only prompt wording that changed). The enhancer's system prompt still says "composition" in two places; left alone on purpose (no prompt changes). Decide when prompts are reviewed.

### `app/api/library/`
- [ ] Anyone who can open the app can read every saved image, seed and prompt (S1). Needs a decision: leave open, ask for a PIN, or hide the prompts.
- [ ] The 30-second list is per server process: with several servers, a new image can take up to 30 seconds to show on the others.

### `actions/*`
- [x] The prompt and image actions accept any prompt and use the server's key when the browser sends none (S1, S2). Decided: no change, the product is hosted without `OPENAI_API_KEY` and `GEMINI_API_KEY`. This holds only while those two are not set on the host.
- [x] `server-only` is imported in every server-only `lib/` file.
- [x] One prompt action and one image action, each taking the provider (Q1).
- [x] Deleting no longer waits for a running generation: it is a DELETE request now.

### `lib/cloudinary/*`, `lib/library/*`, `types/library.ts`
- [x] The 3 oldest library images were saved with the old key `comp`, so their Framing row was empty. The old key is read too now; the stored data is unchanged.
- [x] Stored records are trusted when read back (S7). Checked by `parseRecord` now.

### `types/data.ts`
- [x] `ImageGenState`, `INITIAL_IMAGE_GEN_STATE`, `ImageSlot` and `SlotStatus` had no users. Removed, together with the file (Q3).

### `hooks/page/useGeneration.ts`
- [x] Does too many jobs (Q7); partial results fail silently (Q6).

### `services/aiService.ts`, `lib/ai/*`
- [x] Time limits on OpenAI and Gemini calls (P2): 90 seconds for prompts, 280 for images.
- [x] A failed enhancement is tried once more after an outage (P2). Images never are, because each try is billed.
- [ ] Gemini fan-out is uncapped (P8). Images travel as base64 even after saving (P1).
- [x] Provider error text no longer reaches the browser; keys are removed from the log (S5).

### Hair modifier
- [ ] Parked until the user returns to it (see memory: hair modifier). The concept sandbox has been deleted.

### Fonts and head (`app/layout.tsx`)
- [ ] No security headers or CSP (S3); no landmarks/h1 (A8, the h1 was removed on purpose).

## Cross-cutting
- [ ] Tests: vitest runs 37 files, 158 tests (`bun run test`) (T1). No component tests.
- [ ] No CI (T2), no end-to-end tests (T3), dependency and repo hygiene (S8).
- [ ] "Encrypted" API keys are obfuscation (S4): decide whether to be honest in the UI or harden.
- [ ] Remove `docs/product-analysis.md` references to deleted files (`generate_image_*.ts`) or regenerate the doc once the audit is finished.
- [ ] Global baseline for focus (A4) and reduced motion (A6) is in place; each component's own focus style is done for `components/ui/`; check the rest as they are audited.
