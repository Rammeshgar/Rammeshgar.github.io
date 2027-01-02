# Sadeq Rezai | The Atelier

[Visit the portfolio](https://rammeshgar.github.io/) · [GitHub profile](https://github.com/Rammeshgar) · [LinkedIn](https://www.linkedin.com/in/sadeqrezai/)

I work in implementation and QA automation. At FRAIA I configured client workflows and tested them in browsers and through APIs. At Peroptyx I checked map data and local search results. The projects below show how I use those skills in software I build and maintain.

![Sadeq Rezai and his digital twin](assets/social/working-studio-atelier.png)

## Selected projects

| Case study | What it covers | Project or evidence |
| --- | --- | --- |
| [Exchange Universe](https://rammeshgar.github.io/exchange-universe/) | R/Shiny currency atlas with linked maps, history, conversion and data export. | [Live app](https://sadeq.shinyapps.io/exchange_universe/) · [Source](https://github.com/Rammeshgar/Exchange_Universe_shiny) |
| [Exchange Universe Monitor](https://rammeshgar.github.io/exchange-universe-monitor-case/) | Scheduled browser checks, conversion validation, run history, screenshots and email alert handling. | [Live monitor](https://rammeshgar.github.io/exchange-universe-monitor/) · [Source](https://github.com/Rammeshgar/exchange-universe-monitor) |
| [Seneschal](https://rammeshgar.github.io/seneschal/) | Windows/WSL workspace for coordinating agent tasks, dependencies, permissions and review. Beta 31 refines the desktop companion and compact phone experience. | [Beta 31 release](https://github.com/Rammeshgar/seneschal/releases/tag/v0.2.1-beta.31) · [Source](https://github.com/Rammeshgar/seneschal) |
| [Interactive Digital Twin](https://rammeshgar.github.io/digital-twin/) | Portfolio assistant with text, optional voice, speech-driven animation, articulated hands and a full 3D studio. | [Standalone assistant](https://rammeshgar.github.io/digital-twin-demo/) · [Frontend](https://github.com/Rammeshgar/digital-twin-demo) · [AI service](https://github.com/Rammeshgar/mascot-backend) |
| [Afterlight](https://rammeshgar.github.io/afterlight-case/) | Nine interactive Windows wallpaper scenes in Classic and Cinema 1.8. | [Source and releases](https://github.com/Rammeshgar/afterlight) |
| [Peoples Clinic QA Suite](https://rammeshgar.github.io/qa-suite/) | Historical browser/API validation and monitoring work from my former role at FRAIA. The scheduled checks ended in November 2026. | [Archived dashboard](https://rammeshgar.github.io/PC-test-automation/) · [Source](https://github.com/Rammeshgar/PC-test-automation) |

## What is interactive

- The homepage opens with a portrait rendered from the original character. It uses a still for reduced motion. The conversation and microphone start only on request.
- Choose EUR, GBP or USD in the currency atlas. The next section uses the same fixed example. Move the rounding difference from 0.02 to 0.03 Ft to see where the monitor would flag a failure.
- Give the Seneschal test agent a build and a machine in either order. The buttons illustrate dependencies. The board capture opens separately.
- Open Work for all six case studies. Each starts with the problem, my role, the tools and the outcome. The FRAIA checks are archived.
- The Atelier assistant shares day and night settings with the portfolio. Text remains available without the 3D scene. A delayed or failed request can show a labelled saved project note.
- Homepage files live under atelier/. The avatar and voice interface are served by the separate digital-twin-demo repository.

## Keeping release references current

Run `node tools/check-local-release.mjs` before publishing. It checks the static release files and the latest public Seneschal beta, rejects stale current-release claims, and permits explicitly dated historical captures and labelled historical validation records. For an offline comparison with a known release use `--tag <known-release-tag>`. The script is a verification tool only, not a site runtime dependency.

## Running locally

This is a static GitHub Pages site. No frontend build or API key is required to read the portfolio. From the repository root, serve the files with a static HTTP server:

```sh
python -m http.server 8080
```

Open `http://localhost:8080/`. To exercise the embedded assistant locally, serve the Digital Twin application from the same origin at `/digital-twin-demo/`. Live services have their own access requirements.

## Source layout

| Files | Responsibility |
| --- | --- |
| index.html, atelier/exposure.css, atelier/exposure.mjs | Homepage, gallery, theme and interactions. |
| `atelier/bust.mjs`, `atelier/orbit.mjs` | Portrait and currency routes. |
| `atelier/danube.mjs`, `atelier/crossings.mjs`, `atelier/quays.mjs` | Intro, chapter transitions and the Budapest skyline. |
| `atelier/casework.css`, `atelier/casework.mjs`, `atelier/studies/` | Case openings, responsive captures, zoom and the phone view. |
| `studio-case.css`, `studio-case.mjs`, `studio-v3-studies.css` | Shared case-study layout and interactions. |
| Individual case-study directories | Project content, guides and system maps. |
| `studio-extras.css`, `studio-extras.mjs` | Optional background music and original film. |
| `studio-assistant.css`, `studio-assistant.mjs` | Shared, on-request Digital Twin launcher, same-origin modal and cleanup lifecycle. |
| `assets/portfolio-analytics.js`, `robots.txt`, `sitemap.xml` | Shared analytics configuration and search discovery. |

The [January 2027 revision](docs/design-history-2027-01-02-atelier.md) records the current interactions and what to check locally. The earlier film and its performance results belong to the November 2026 release.

The existing GA4 and Microsoft Clarity setup respects DNT and GPC. Local previews and embedded guides skip analytics. Request CV opens an email request. The private CV and provider credentials stay out of the site.

Previous design revisions, including the earlier film-based homepage and guide build notes, are recorded in the [design history](docs/design-history-through-2026-11-07.md) and the other [project documentation](docs/).

The December 2026 editorial revision is recorded in the [local refresh notes](docs/design-history-2026-12-06-local-refresh.md).
