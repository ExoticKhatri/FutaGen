# Image Generation Models — OpenAI vs Gemini

Reference doc for choosing/wiring aspect-ratio and size options in the Control Panel.
OpenAI section is also mirrored in `todo.md`.

## OpenAI — GPT Image (`POST /v1/images/generations`)

Current model in `lib/ai/image/openai.ts`: `gpt-image-2.6-sunburst`.

| Model | Notes |
| --- | --- |
| `gpt-image-2.6-sunburst` | fine detail, current flagship |
| `gpt-image-2.6-flare` | fast iteration variant |
| `gpt-image-2.5-sunburst` (+ dated snapshots) | previous gen, fine detail |
| `gpt-image-2.5-flare` (+ dated snapshots) | previous gen, fast iteration |

| Parameter | Values | Notes |
| --- | --- | --- |
| `prompt` | string, max 32000 chars | required |
| `n` | `1`–`10` | number of images, default 1 |
| `size` | `auto`, `1024x1024`, `1536x1024`, `1024x1536`, `256x256`, `512x512`, `1792x1024`, `1024x1792`, or custom `WxH` | fixed **pixel-dimension strings**, not named ratios; custom size: multiples of 16, ≤3840px/edge, aspect ratio 1:3–3:1, total pixels 655,360–8,294,400; default `auto` |
| `quality` | `low`, `medium`, `high`, `xhigh`, `max`, `auto` | `xhigh`/`max` only on 2.5/2.6 Sunburst & Flare; default `auto` |
| `background` | `transparent`, `opaque`, `auto` | transparent needs `output_format: png`/`webp`; default `auto` |
| `output_format` | `png`, `webp`, `jpeg`, `gif`, `svg` | default `png` |
| `output_compression` | `0`–`100` | webp/jpeg only; default 100 |
| `moderation` | `low`, `auto` | default `auto` |
| `safety_identifier` | string, max 128 | replaces deprecated `user` |
| `stream` / `partial_images` | bool / `0`–`3` | streaming |
| `complexity` | `low`, `medium`, `high` | SVG planning effort |
| `frame_count` | `2`–`16` | GIF only, default 9 |
| `frame_duration_ms` | min `20`, capped `655350` | GIF only, default 200 |
| `svg.model` / `svg.reasoning.effort` | — | SVG output, requires `n:1`, no streaming |

**Aspect ratios available (derived from `size`)**: 1:1 (`1024x1024`, `256x256`, `512x512`), 3:2 (`1536x1024`, `1792x1024` ≈), 2:3 (`1024x1536`, `1024x1792` ≈). Custom sizes can hit any ratio between 1:3 and 3:1.

Deprecated/not applicable: `style` (vivid/natural, legacy DALL·E), `response_format` (legacy, always returns `b64_json` now), `user` (→ `safety_identifier`).

## Gemini — "Nano Banana" family (Interactions API)

`POST https://generativelanguage.googleapis.com/v1beta/interactions`
Headers: `x-goog-api-key`, `Content-Type: application/json`, `Api-Revision: 2026-05-20`.
Current model in `lib/ai/image/gemini.ts`: `gemini-nano-banana-3`.

| Model | Notes | Max resolution |
| --- | --- | --- |
| `gemini-nano-banana-3` | latest, highest quality; alpha transparency, layer decomposition, object segmentation, dense visual perception | 1K/2K/4K/8K |
| `gemini-nano-banana-2.1` | update to Nano Banana 2, high-efficiency + conversational editing | 1K/2K/4K |
| `gemini-3.1-flash-lite-image` ("Nano Banana 2 Lite") | fastest/cheapest, not optimized for multi-reference or multi-turn editing | — |
| `gemini-3.1-flash-image` ("Nano Banana 2") | previous-gen workhorse, 4K gen, multi-reference consistency | 512px/1K/2K/4K |
| `gemini-3-pro-image` ("Nano Banana Pro") | premium, uses "Thinking" reasoning for complex visual tasks | 1K/2K/4K |
| `gemini-2.5-flash-image` ("Nano Banana", legacy) | legacy; migrate to Nano Banana 2 Lite | 1024x1024 only (one size per ratio) |

| Parameter | Location | Values | Notes |
| --- | --- | --- | --- |
| `background` | `response_format` | `transparent`, `opaque`, `auto` | Nano Banana 3 only, v1beta; default `auto` |
| `mime_type` | `response_format` | e.g. `image/png`, `image/jpeg` | Nano Banana 3 defaults to `image/jpeg` |
| `aspect_ratio` | `response_format` | named ratio strings (see below) | defaults to matching input image, else `1:1` |
| `image_size` | `response_format` | `"1K"`, `"2K"`, `"4K"`, `"8K"` (uppercase only) | default `1K`; `8K` needs v1beta + ≥300s client timeout |
| `thinking_level` | `generation_config` | `minimal`, `medium`, `high` | Nano Banana 3 only; default `medium` (Nano Banana 3), `minimal` (3.1 models) |
| `image_config.task` | `generation_config` | `upscale`, `svg_layering` | direct upsampling / SVG output |
| `temperature`, `top_p` | `generation_config` | — | deprecated in the Interactions API |
| `max_output_tokens` | `generation_config` | — | not supported for Nano Banana models |

**Aspect ratios**: `1:1`, `1:4`, `1:8`, `2:3`, `3:2`, `3:4`, `4:1`, `4:3`, `4:5`, `5:4`, `8:1`, `9:16`, `16:9`, `21:9` — **named-ratio strings**, not pixel dimensions (older/legacy ultra-wide `1:4`/`4:1`/`1:8`/`8:1` only on Nano Banana 3 / 2.1 / 3.1 Flash).

**Resolution tiers** (pixel sizes at 1:1): Nano Banana 3 → 1024/2048/4096/8192; Nano Banana 2.1 → 1024/2048/4096; Nano Banana 2 (`gemini-3.1-flash-image`) → 512/1024/2048/4096; Nano Banana Pro → 1024/2048/4096; legacy `gemini-2.5-flash-image` → one fixed size per ratio, 1:1 = 1024x1024.

Response: `steps[]` array; generated image is a `model_output` step's `content` block (`type: "image"`, `mime_type`, base64 `data`). All outputs carry a SynthID watermark.

## Comparison — does the user's question have a "yes" or "no" answer?

**They are structurally different, not just different value lists:**

- **OpenAI `size`**: fixed pixel-dimension strings (`1536x1024`) or a custom `WxH`, chosen from/constrained by absolute pixel limits. Aspect ratio is implicit in the WxH pair.
- **Gemini `aspect_ratio`**: a **named ratio token** (`"16:9"`, `"3:4"`, …) completely decoupled from `image_size` (`1K`/`2K`/`4K`/`8K`), which is a separate independent resolution-tier parameter.

So a Control Panel selector has to be designed per-provider: for OpenAI, picking an "aspect ratio" really means picking one of the fixed `size` strings (or building a custom `WxH`); for Gemini it means picking one of the 14 named ratio tokens, plus optionally a separate resolution tier. The closest shared ratios both support: **1:1, 3:2/2:3, and roughly 3:4/4:3** (OpenAI has no exact `3:4`/`4:3` string — its closest is `1024x1536`/`1536x1024`, i.e. 2:3/3:2). Gemini supports several ratios OpenAI has no equivalent for at all (`21:9`, `9:16`, `5:4`, `4:5`, `1:4`, `4:1`, `1:8`, `8:1`).

## Text models (prompt enhancing)

Checked against the providers' deprecation pages on 2026-12-28.

| Provider | Model | Where | Notes |
| --- | --- | --- | --- |
| OpenAI | `gpt-6-luna` | `lib/ai/prompt/openai.ts`, override with `OPENAI_MODEL` | OpenAI's replacement for `gpt-4o`, which stops on 2027-01-14 |
| Gemini | `gemini-3.8-flash` | `lib/ai/prompt/gemini.ts`, override with `GEMINI_MODEL` | `temperature` is deprecated for it; default thinking level is `medium` |

Neither request sends `temperature`.
