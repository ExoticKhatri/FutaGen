# TODO

- [x] view panel: rounded corners + border on the panel card
- [x] view panel: folder-tab header (tabs attached to the panel's top edge, right-aligned)
- [x] dock: fixed/sticky to the bottom on mobile (stacked layout), in-flow on desktop
- [x] layout: review panel on top, control panel below, when stacked on mobile
- [ ] add the model selection for the gpt
- [ ] add a quality selector (low / medium / high / xhigh / max / auto)
- [ ] add a size selector (auto / 1024x1024 / 1536x1024 / 1024x1536 / custom)
- [ ] add a background option (transparent / opaque / auto) — transparent needs output_format png/webp
- [ ] add an output_format option (png / webp / jpeg / gif / svg)
- [ ] consider a moderation toggle (auto / low)

## Reference: OpenAI GPT Image API parameters (`POST /v1/images/generations`)

Current model in `lib/openaiImage.ts`: `gpt-image-2.6-sunburst` (valid, current).

| Parameter | Values | Notes |
| --- | --- | --- |
| `model` | `gpt-image-2.6-sunburst`, `gpt-image-2.6-flare`, `gpt-image-2.5-sunburst`, `gpt-image-2.5-flare` (+ dated snapshots) | Sunburst = fine detail, Flare = fast iteration |
| `prompt` | string, max 32000 chars | required |
| `n` | `1`–`10` | number of images, default 1 |
| `size` | `auto`, `1024x1024`, `1536x1024`, `1024x1536`, `256x256`, `512x512`, `1792x1024`, `1024x1792`, or custom `WxH` | custom: multiples of 16, ≤3840px/edge, aspect ratio 1:3–3:1, total pixels 655,360–8,294,400; default `auto` |
| `quality` | `low`, `medium`, `high`, `xhigh`, `max`, `auto` | `xhigh`/`max` only on 2.5/2.6 Sunburst & Flare; default `auto` |
| `background` | `transparent`, `opaque`, `auto` | transparent needs `output_format: png` or `webp`; default `auto` |
| `output_format` | `png`, `webp`, `jpeg`, `gif`, `svg` | GPT-image-only; default `png` |
| `output_compression` | `0`–`100` | only with webp/jpeg output; default 100 |
| `moderation` | `low`, `auto` | `low` = less restrictive filtering; default `auto` |
| `safety_identifier` | string, max 128 chars | replaces deprecated `user` param; hash of a stable end-user id |
| `stream` | boolean | streaming mode, GPT-image-only; default false |
| `partial_images` | `0`–`3` | number of partial images in streaming responses; default 0 |
| `complexity` | `low`, `medium`, `high` | planning effort (separate from render `quality`); for svg output controls the reference image |
| `frame_count` | `2`–`16` | GIF output only; default 9 |
| `frame_duration_ms` | min `20`, capped `655350` | per-frame delay, GIF output only; default 200, rounded to nearest 10ms |
| `svg.model` / `svg.reasoning.effort` | — | selects model/reasoning for SVG output; requires `output_format: svg`, `n: 1`; no streaming/partial_images/output_compression |

### Deprecated / not applicable to GPT Image models

- `style` (`vivid`/`natural`) — legacy DALL·E param, ignored by GPT Image; put style in the prompt text instead.
- `response_format` (`url`/`b64_json`) — legacy; GPT Image always returns base64 (`b64_json`).
- `user` — deprecated in favor of `safety_identifier` (still accepted for backward compatibility).

### Response shape (`ImagesResponse`)

- `created`, `background`, `model`, `output_format`, `quality`, `safety_identifier`, `size`, `usage` (token counts)
- `data[]`: `b64_json` (returned by default for GPT Image models), `revised_prompt`/`url` (not returned by GPT Image models), `encrypted_edit_state` (can be sent to `POST /v1/images/edits`)


- [x] settings: auto-close modal after save
- [x] settings: detect configured .env keys server-side and show a grayed "using server env key" hint + placeholder in the matching field; localStorage key (if entered) still takes priority, env is only a fallback

make the setting spannel more better for mobile and reduce down the options