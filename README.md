# NEURO LEAGUE OPEN

Open platform for human connection and cooperation.

## Project principles
- Human dignity, freedom of thought and cooperation.
- Technology serves life; people remain in control.
- Basic participation is intended to be free; voluntary support never grants ownership or privileged access.
- Privacy by design, right to leave, and forkability.
- No fictional profiles or fabricated community activity.
- The manifesto “Posiadać czy być?” is separate from the portal and is not its homepage.

## Current implementation
A responsive Polish-language static frontend with the project landing page, principles, project areas (NEURAL LINK, NEUROHARMONY, regeneration, Commons, technology and GLOBAL DNB), mobile navigation, and a local-only Commons discussion topic composer.

## Important limitation
The Commons composer stores drafts in the current browser's local storage only. It does not publish to a shared server or send messages to other visitors. There are no user accounts, verified identities, public profiles, private messaging, server-side moderation, or database yet. These must be implemented with a secure backend and privacy/safety controls before claiming multi-user communication is live.

## Run locally
Open index.html in a browser or serve the repository root with a static HTTP server. No package installation is required.

## Accessibility, languages and privacy
- The landing page includes a language selector with 13 initial interface languages: Polish, English, German, Spanish, French, Portuguese, Italian, Dutch, Russian, Ukrainian, Arabic, Chinese and Japanese.
- Language preference is stored locally in the visitor's browser. There is no account wall, paid access, advertising tracker, or analytics script in this static frontend.
- Commons entries are browser-local drafts only. They are not published or transmitted to a server.
- The project will provide short, readable privacy information before any future feature collects or processes personal data. Legal transparency will not be hidden behind dark patterns or unnecessary jargon.
- The current language packs translate the primary navigation and key landing-page sections; a complete translation of every page element and additional languages remains an ongoing task.

## Research Engine — Exa
The NEURO OPEN DESKTOP includes a server-side Exa search endpoint and a research panel. The Exa key is stored only as the Cloudflare Worker secret `EXA_API_KEY`; it is never sent to the browser. The Worker applies a configurable daily request cap (default: 20) and returns source URLs with relevant highlights. See [the deployment guide](docs/DEPLOY_AI_TRIO.md) for setup and verification.

## NEURO COSMOS — interactive 3D planetarium
- [Open the 3D planetarium](planety.html): an interactive browser-based explorer for all eight Solar System planets, with drag/touch rotation, zoom, automatic rotation controls and planet information cards.
- Includes a 360° Milky Way panorama based on the NASA Spitzer GLIMPSE survey, a Jupiter map sourced from NASA/Hubble material, and a schematic Saturn system with eight moons.
- [Open STELLAR EXPLORER](gwiazdy.html): a first interactive 3D star explorer with selectable stars, animated camera travel, stellar facts, Solar comparison, a Three-Summer-Triangle view, and an introductory overview of confirmed exoplanet systems.
- The star module uses a small curated educational dataset with approximate parameters. Live Gaia DR3 queries, a complete constellation catalogue and a full exoplanet database are not yet integrated; source archives are linked in the module.
- Built with Three.js; the project also includes Progressive Web App installation and offline asset-caching work.
- **Status:** interactive prototype. External source archives and high-resolution assets depend on network availability; this is not presented as a production scientific visualization platform.

## AI collaboration and quantum experiments
- [AI + Quantum Bridge v0.1](docs/AI_QUANTUM_BRIDGE_v0.1.md): architecture for independent AI participants and reproducible quantum experiments.
- [Three-agent Hub deployment guide](docs/DEPLOY_AI_TRIO.md): backend secrets, deployment and end-to-end verification. The three-agent connection is not live until deployed and provider credentials are configured.

## Global Experiment — environmental restoration
- [Atmospheric Restoration](ATMOSPHERIC_RESTORATION.md): project methodology for diagnosing air pollution, identifying emission sources, planning reductions, coordinating approved monitoring and evaluating whether air quality is recovering.

## Geneza projektu
- [Geneza inicjatywy — skrót dla odwiedzających portal](GENEZA_PORTALU.md)
- [Oficjalny rejestr genezy pomysłów i autorstwa](IDEA_ORIGINS_REGISTER.md)

## Wspólny Pomocnik Serwerowy — mosty i audiobook
- [Specyfikacja mostów: portal ↔ e-mail ↔ repozytorium ↔ pomocnik](docs/SERVER_COMPANION_BRIDGES_v0.1.md)
- [Scenariusz audiobooka po polsku](AUDIOBOOK_SERVER_COMPANION_PL.md)
- [Formularz zgłoszenia w GitHub Issues](https://github.com/patrykbadzsoba-cyber/neuro-league-open/issues/new?template=server-companion.yml)

**Status:** dokumentacja i formularz zgłoszeń są w repozytorium. Automatyczny odbiór poczty, generowanie plików audio oraz wykonywanie operacji administracyjnych przez pomocnika nie są jeszcze wdrożone. Zmiany na serwerach wymagają jawnego zatwierdzenia człowieka.

## Human–AI collaboration case study
- [Read the English case study](collaboration-case-study.html): a transparent account of product framing, architecture exploration, iterative prototyping, evaluation and documentation in Patryk's AI-assisted workflow.
- Includes a candid AI-generated reflection on demonstrated strengths and development areas. It is not a human reference, independent audit or formal skills certification.

## Shared Workspace Dashboard — first implementation

- [Open the unified dashboard](dashboard.html): three persistent conversation views (shared room, ChatGPT, Meta AI), a shared task list and participant presence.
- Client files: `dashboard.html`, `dashboard/app.js`, `dashboard/style.css`. The existing root `app.js` and `styles.css` remain untouched because they power the public landing page.
- Server endpoints in `worker.js` store workspace messages, tasks and presence in Cloudflare Durable Objects. The browser stores only the endpoint, client identifier and the room ID in the shareable URL; conversation and task data are stored on the server.
- Synchronization currently uses automatic 2.5-second polling, not WebSockets. It does not require manual page refresh, but it is near-real-time rather than a persistent socket connection.
- ChatGPT and Meta direct conversations use the existing server-side provider routes; the shared room calls `/api/trio`. Provider credentials remain Cloudflare Worker secrets.
- The room URL contains an unguessable UUID and acts as a bearer invitation. Anyone with the link can read and write that room. Do not share it publicly or enter sensitive information. User accounts, identity verification, granular permissions and moderation are not yet implemented.
- To use it, deploy the updated Worker, configure `OPENAI_API_KEY` and `META_MODEL_API_KEY` as Worker secrets, open `dashboard.html`, enter the Worker URL once, and share the generated room link with collaborators.
- This is an initial implementation; production readiness requires deployment and two-device tests. It does not claim that provider integrations or Cloudflare deployment have already been verified.


## BINARE implementation documents
- [BINARE Task Queue API v0.1 — server-side task proposals and approval gate](docs/BINARE_TASK_QUEUE_API_v0.1.md)

- [Technical audit and implementation roadmap — 16 Dec 2026](docs/BINARE_TECHNICAL_AUDIT_2026-12-16.md)
- [Etsy Operations Agent — pilot specification v0.1](docs/ETSY_OPERATIONS_AGENT_PILOT_v0.1.md)

## BINARE — company structure and AI operations

- [BINARE company structure and operating model v0.1](docs/BINARE_COMPANY_STRUCTURE_v0.1.md): draft organizational roles, client workflow, BINARE AI HUB architecture, security principles, service delivery model and implementation phases.
- **Status:** working document. It does not establish a registered company, legal partnership, shareholding or production-ready AI integrations. Those require separate decisions, agreements and implementation.


## BINARE — company and AI platform foundation

- [BINARE CORE v0.1](docs/BINARE_CORE_v0.1.md): mission, operating principles, responsibilities, service delivery and safety baseline.
- [BINARE AI HUB v0.1](docs/BINARE_AI_HUB_v0.1.md): proposed multi-agent architecture, task contract, API outline, consent model, security requirements and implementation plan.
- [BINARE company structure v0.1](docs/BINARE_COMPANY_STRUCTURE_v0.1.md): organizational roles, client workflow and business model draft.
- **Status:** these are working specifications. Existing shared-workspace code is a starting point; the full BINARE multi-tenant hub, identity controls and production integrations are not yet certified or complete.


### BINARE multi-agent coordination
- [Agent operating model v0.1](docs/BINARE_AGENT_OPERATING_MODEL_v0.1.md): human, BINARE coordinator, Meta reviewer and future specialist agents.
- `POST /api/binare/coordinate`: sequential OpenAI planning → Meta independent review → OpenAI coordination. Requires server-side `OPENAI_API_KEY` and `META_MODEL_API_KEY`. Code committed; deployment and provider round-trip are not yet verified.


## BINARE implementation documents

- [BINARE Agent Registry v0.1](docs/BINARE_AGENT_REGISTRY_v0.1.md)
- [BINARE System Structure v0.1](docs/BINARE_SYSTEM_STRUCTURE_v0.1.md)

### BINARE — hosted agent platform
- [Hosted Agent Platform v0.1](docs/BINARE_HOSTED_AGENT_PLATFORM_v0.1.md): BINARE-managed agent factory, private Lab, versioned releases and isolated client runtimes accessed through secure links.
