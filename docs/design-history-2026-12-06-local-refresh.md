# 6 December 2026 — professional content refresh

This revision was prepared and qualified locally from portfolio commit `b27b7b3`. The existing Working Studio identity, workflow instrument, guide architecture, motion previews, theme handling and assistant lifecycle were retained.

## Content

- The homepage identifies the professional focus as implementation and QA automation, introduces FRAIA and Peroptyx earlier, and links a real, small monitoring evidence capture beside the interactive instrument.
- All six project cases open with a Role / Stack / Problem / Outcome summary. Outcomes are descriptive where no defensible measurement exists. The archived clinic material remains explicitly historical.
- The About section explains the dated career progression, tools, AI-assisted implementation and the clean-VM startup verification example. The portfolio does not publish private contact records, CV files, provider credentials or company-private artifacts.
- Seneschal current-release references identify `v0.2.1-beta.31`, published 6 December 2026. Older validation metrics are attributed to their own builds. The map describes the board architecture without presenting an old beta as current.
- Social cards and site metadata retain the original layout and self-hosted fonts; the changed project cards use the updated captures. Sitemap routes are unchanged.

## Evidence provenance

| Asset | Source | Capture date and scope |
| --- | --- | --- |
| `exchange-monitor-dashboard.webp`, `monitor-proof.webp` | [Public Exchange Universe Monitor](https://rammeshgar.github.io/exchange-universe-monitor/) | 6 Dec 2026; recorded status graph at capture time. The header indicated delayed scheduled checks, despite the most recent recorded checks passing. |
| `seneschal-beta31-workspace.webp`, `seneschal-beta31-companion.webp`, `seneschal-beta31-phone.webp` | [Beta 31 release](https://github.com/Rammeshgar/seneschal/releases/tag/v0.2.1-beta.31) | 6 Dec 2026; official privacy-safe Night Studio, authored-model poses and compact phone chat visuals, converted to WebP. The original PNG blob hashes matched the release repository. |
| `afterlight-cinema-20261206.webp` | [Afterlight 1.8 source release](https://github.com/Rammeshgar/afterlight/releases/tag/v1.8.0) | 6 Dec 2026; browser renderer from official source ZIP, SHA-256 `6aed44f6c3167e1d0d4ed9a97a4ea5a5d18a90a5ded41a4c7e3a556221195a80`. Not a Windows desktop placement test. |

Seneschal's [Beta 31 release notes](https://github.com/Rammeshgar/seneschal/releases/tag/v0.2.1-beta.31) record 489 Windows unit checks, 20 Linux backup checks and passing desktop, phone, narrow-screen and Persian/RTL fixtures. Its release ZIP matched the published SHA-256 `1f7602d99ecccc015729c865a61b2b01b80c6a472fa271bf06c87e6f95a0a5e6`. The [Beta 29 release](https://github.com/Rammeshgar/seneschal/releases/tag/v0.2.1-beta.29) records 264 isolated qualification checks and 86 targeted tests, and the older [Beta 22 release](https://github.com/Rammeshgar/seneschal/releases/tag/v0.2.1-beta.22) records the clean-VM installation fix. Those counts describe separate older builds, not the current release.

## Verification tools

- `node tools/check-local-release.mjs` validates the current static release candidate, including metadata, image dimensions, local references, summaries, sitemap and version drift. This checks local files, not a live deployment.
- `node tools/check-delivery.mjs` qualifies the retained canonical assistant approach and includes the version guard.
- `node tools/check-seneschal-version.mjs` reads the latest public GitHub beta. Use `--tag <known-release-tag>` only for explicit offline verification.
- `node tools/check-analytics-guard.mjs` exercises the unchanged analytics code without sending real data.

The original 23 interaction checks passed on both the unmodified baseline and the candidate. A separate local responsive fixture covers all seven portfolio routes at 360, 768 and 1440 pixels in day and night themes, including reduced motion, visible keyboard focus and the assistant's on-request mount and close. A contrast fix keeps the existing assistant launcher's foreground visible on the case pages. A later repeat exposed a media readiness race: the hover preview could announce readiness just before a rejected autoplay request triggered the existing guide fallback. Readiness now follows successful playback rather than decoding alone; the screenshot and guide fallback remain available.

The qualification described here concerns local source and browser behavior. Public Search Console, indexing and live-deployment verification are separate checks.
