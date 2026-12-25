# Project status

Updated 2026-12-24. This is the canonical handoff. Update it after each work session.

## Read next

- [Project brief and prompts](../Pit-Wall-Codex.md)
- [Agent contract](../AGENTS.md)
- [Design and storyboard](design.md) — review before prototype.
- [Architecture and data flow](architecture.md) — prototype and implementation.
- [Content and evidence](content.md) — copy and project ingestion.
- [Quality and release](quality.md) — tests, performance, acceptance.
- [Roadmap](roadmap.md) — sequence and approvals.

## Current state

| Stage | State | Evidence / next action |
| --- | --- | --- |
| 00 Contract | Complete | AGENTS.md and this handoff created. |
| 01 Storyboard | Approved to prototype | Design document includes both viewports and mobile alternate. |
| 02 Grey-box | Implemented, pending visual review | [Review guide](prototype.md) and local standalone previews. |
| 03 Car | Approved by Bhavesh | [v02 sources, renders and QA](assets.md). Both triangle budgets passed. |
| 03B Export | Exported and integrated | Both loader checks passed. Browser verification blocked by the sandbox. |
| 04 Production lap | Implemented, browser verification pending | [Local review](prototype.md) and [airflow study](../assets-source/airflow/README.md). |
| 05 About / contact | Implemented, browser review pending | Pit wall story, internship question, annotated corner and GitHub footer. |
| 06 Selected work | Three approved plans | SessionShift, ReCut and Aftermath. Await evidence for completed case studies. |
| 07 QA | Offline checks passed, browser and phone checks pending | [Findings, fixes and measurements](quality.md#stage-07-review--24-december-2026). |
| 08 Release | Prepared locally | [Deployment checklist](release.md). Preview, production and DNS pending approval. |

## Environment observed

- Workspace started with the build guide only. Git status reports no Git repository (visible .git directory is empty); initialize/version control when scaffolding is authorized and writable.
- Node v26.13.1, npm 11.20.0, Blender and Chromium executables available. No pnpm executable found. Vite, Three.js, GSAP, TypeScript and Playwright are pinned in package-lock.json.
- Relevant local skill directories exist: Design Taste, GSAP core/timeline/ScrollTrigger/performance, Three.js, algorithmic-art and Impeccable. Design Taste was read and its layout generator used during planning.
- Blender MCP addon status check could not connect to localhost:9876; it also reported an outdated on-disk addon (expected protocol 23). Retried on 2026-12-23. Used separate Blender 5.3 background processes with factory settings for stage 03. The live scene was never opened.
- Registry DNS failed. Dependencies came from matching installed package versions on this machine. npm ls --depth=0 succeeded. Clean npm ci remains unverified.
- npm run typecheck and npm run build passed. Stage 04 initial JS 1.59 KB gzip, lazy scene 209.44 KB gzip (Vite warns about the 754.30 KB minified chunk). Phone WebP 26,352 bytes. Combined GLBs 873,940 bytes. See [export checks](assets.md).
- Vite HTML transforms produced 0, 1, 3 and 6 articles with corresponding navigation. Production output scan found no fixture text or planned project names. Offline Three.js projection checks with simulated anchors passed for four counts at 320×640, 390×844, 768×1024, 1440×900 and 844×390. Camera matrices and car poses matched on reverse traversal.
- npm test was blocked before execution because the sandbox denied listening on local ports. Chromium also failed its socket initialization. Browser appearance, interactions, physical phone performance and live poster alignment remain unverified. Both updated Blender posters were inspected separately. Saira is unavailable locally. Headings use the system fallback. Atkinson Hyperlegible Next is bundled as a body fallback with its OFL.
- Local .preview/index.html and .preview/lap.html embed both v02 assets for offline review and are excluded from deployment. The served site requests a single variant. Use the dev server for current edits.

## Stage 04 evidence

- Compared two seeded fields. Kept 96 desktop and 32 phone lines to preserve wheel, intake and cockpit contrast. No measured hardware evidence supports increasing density yet. The private p5.js viewer needs its CDN and was syntax checked only. Stills came from local perspective projection over the posters.
- The first phone projection clipped the rear wing midway through the exit. A constant-clearance arc and a small temporary zoom reduction fixed the crop. Offline desktop and phone projections were inspected, with simplified lighting and no HTML overlays.
- `npm run check:lap` passed on Node 26. It covers seeded prefixes, both red-line junctions, material reset, simulated preference and no-WebGL paths with zero fetches, quality changes with synthetic frame times, and camera matrices in both directions with 0, 1, 3 and 6 records. Real model vertices stayed in the zero-project frame at 320×640, 390×844, 360×900, 768×1024, 1440×900 and 844×390.
- GLSL ES 3 shader pair compiled and linked with glslangValidator using Three.js color conversion and declarations. `npm run check:car`, typecheck, build and snapshot passed. Both standalone scripts parsed. No fixture, planned title or p5.js strings were found in dist. Playwright discovered 19 tests. Execution failed before any ran because local servers could not bind. Chromium startup also failed with a socket permission error.

## Stage 05 evidence

The static About section pairs the confirmed introduction with an original inline racing-line figure. Read the text first on phones. The footer ends the red line under GitHub and provides a native return link. No unverified anecdote, project lesson or other contact details are included.

The production build, typecheck, lap checks, snapshot generation and script parsing passed. Checked anchors, unique IDs, biography and footer links in the production page and 1, 3 and 6 fixture transforms. Inspected the standalone SVG at 520 and 288 pixels wide. Four new tests in tests/about.spec.ts bring discovery to 23. Playwright could not start its server due to localhost EPERM, so responsive layout remains unverified in browsers.

## Decisions and approvals

Confirmed by the supplied brief: original racing-inspired portfolio, vanilla TypeScript stack, static-first architecture, visual palette, staged workflow, zero-project state, performance targets. Bhavesh authorized moving from storyboard to grey-box. Camera values are provisional until visual review. Bhavesh requested continuation into modeling. Physical phone motion review remains unverified. Bhavesh approved car v02 on 2026-12-24. The later profile update approves the pit wall story. Domain and release remain open.

## Stage 08 evidence

Added Vercel settings, GitHub Actions, a custom 404, favicon, 1200 × 630 social card and environment-specific indexing. Both in-memory builds passed release checks. Typecheck, production build, markup, lap, car, transfer budget and snapshot checks passed. Playwright discovered 29 tests but its server could not start. GitHub Actions has not run. The checkout lacks Git metadata.

An isolated npm ci exposed a missing optional Playwright fsevents 2.3.2 lock entry. Restored the exact registry reference and integrity hash from an existing lockfile. npm ci --dry-run passed. A full isolated install still failed on registry DNS. Vite continues to flag the deferred 754 KB scene chunk.

## Planned work and profile update

Bhavesh explicitly approved the three planned entries in `src/content.ts`, his new tagline and About story. Project sections show a Planned label, descriptive copy, stack and expandable concept sketch. Links and results remain absent. Keep the same slug when converting each record to a completed case study. The default snapshot is `.preview/index.html`, with separate empty and fixture versions.

Build, typecheck, markup, lap, car, transfer budget, release, mixed-record validation and snapshot checks passed. Initial JS was 1,723 bytes gzip. Reviewed the three SVGs separately and checked the embedded script syntax. Playwright discovered 32 tests. Local server startup and Chromium socket access remain blocked, so browser interaction and responsive layout still need review.

## Scroll refinement

The 3D view now eases toward native scroll over successive frames. Project joins share a continuous speed, the track grain uses filtered mipmaps and in-page navigation scrolls smoothly when motion is enabled. Regenerated standalone previews. Typecheck, build, markup, budgets, release and lap checks passed, including simulated 30, 60 and 120 Hz easing, reversal and settling. Playwright could not start the preview server (localhost EPERM). Real frame pacing and perceived smoothness still need device review.

## Supplied car update · 2026-12-24

Bhavesh requested an optimized adaptation. Local v03 uses Abu Saif’s generic body with the original running gear, a new paint scheme and no image textures. The Cadillac was excluded. Both source downloads and v02 scenes are unchanged. Keep the [asset credit and rebuild notes](assets.md#current-v03-hybrid). New styling awaits visual feedback.

Both variants passed loader, pivot and triangle gates. Combined size rose from 873,940 to 1,339,648 bytes, still below the 2 MB limit. Inspected Blender renders and the new social image. Camera, smoothing, build, typecheck, static accessibility, transfer, release and snapshot checks passed. Playwright could not start the server. Confirm real phone frame pacing and live shading before release.

## V04 detail and circuit · 2026-12-24

Bhavesh raised the requested car budgets to 60–80k desktop and about 40k mobile. [New exports](assets.md#current-v04-high-detail-hybrid) measure 69,512 and 39,291 triangles. Phone resolution can reach 2× under a 1.35 MP cap and falls back through adaptive tiers. Phone landscape starts use the lighter mesh on coarse pointers. Rebuilt both posters, standalone snapshots and the social image with custom slanted lettering. Desktop R mode adds a reflection pass with irregular puddles. Grid and track details share one vertex-colored mesh.

Verified the rendered social image and top-down geometry projection. The wet shader compiled and linked offline. Build, typecheck, lap, camera, car, transfer, release, markup and reflection disposal checks passed. Combined assets are 1,684,000 bytes. Vite warns about the deferred scene chunk. Playwright discovered 32 tests but the local server was denied permission to listen. Live wet appearance, phone layout, sharpness and real FPS remain unverified.

## Automatic mobile motion and name

Per Bhavesh’s request, removed the page motion toggle. The mobile camera arcs gently around the car and blends into the lap on scroll. Lightweight SVG airflow runs while loading, with data saver, or when WebGL fails. OS reduced motion selects a still poster. The name pairs bold upright and italic outlines with a red dot. Regenerate with scripts/wordmark.py using fontTools and local Liberation fonts, then run bash scripts/social-card.sh. The OFL is in public/fonts/liberation-OFL.txt.

Reviewed the social render. The build, typecheck, accessibility, camera, preference, budget and release checks passed. Local ports remain blocked with EPERM, so phone playback still needs direct review.

## Chequered finish and project pit stops

Bhavesh supplied the reference for the new single-line lettering and two chequered rows. The current vector artwork lives in src/wordmark.ts. The earlier Python generator now targets the archive. Desktop and mobile share the camera orbit, scroll timing, airflow density and pit stops. Portrait phones use a larger car and a 42% track window above the text. Double-tapping the car toggles wet mode at full quality. Each planned project has a numbered stall, a brief pause in travel and a native project dialog. Without JavaScript, the descriptions stay inline.

Inspected the share image and offline projections of all three stops. Corrected mobile exit cropping and rechecked the camera at eight sizes. Build, typecheck, markup, lap, budgets, release and snapshots passed. The 34 Playwright cases were discovered but localhost EPERM blocked the preview server and Chromium failed to start. Confirm dialog behavior, touch and actual phone frame rates in a live browser.

## Project names on asphalt · 2026-12-24

The planned projects now use a full-width track. Each name is painted on the road and the complete centered article rises automatically at its stop. The side column and modal are retired for these plans. Static reading and keyboard access remain available. Fixed direct links that could lose their target during scene startup.

Inspected all three stops in Chromium at 1280×800 and 390×844. All 34 Playwright tests passed using the local servers with permission outside the sandbox. Build, typecheck, lap, access, budgets, release and snapshot checks passed. The deferred scene still triggers Vite's chunk warning. Physical phone pacing remains unverified. Review the new stops on a phone next.

## Desktop layout on phones · 2026-12-24

The planned lap now shares desktop camera perspective, fallback poster, horizontal hero controls, paired About columns and side-by-side footer links. The pit view and reveal distance scale with the shorter viewport dimension. Kept the phone mesh and resolution tiers. The shared poster measures 127,298 bytes.

Inspected Chromium captures at 320, 390, 430 and 1280 px and reduced-motion captures at 320, 390 and 760 px. All 36 Playwright cases passed. Typecheck, build, lap, access, budgets, release and snapshots passed. Next check small type and animation pacing on a physical phone.

## Forward pit approach · 2026-12-24

All three projects now share a forward section with two gentle bends. The measured cumulative change in heading between stops fell from 194° and 222° to 21° and 20°. The closing loop sits outside the scroll route. The lap check now samples forward movement, heading and cumulative turn on each leg for one, three and six projects.

Inspected all three stops and both midpoints in Chromium at 1280×800 and 390×844. Six targeted Playwright checks passed, along with build, typecheck, lap, access, budgets, release and snapshots. Physical phone scroll feel remains to be reviewed.

## Pit stop reveal · 2026-12-24

The red line extends from the centre as the project sheet opens in place. The title and details fade in over 550 ms. Keyboard focus shows the content immediately. Build, typecheck, access and snapshot checks passed. Three focused Chromium tests passed for direct links, reverse scrolling and reduced motion at desktop and phone widths. Review the motion on a physical phone next.

## Project reading and departure · 2026-12-24

Removed the Selected work heading and project list from the planned collection. The hero intro fades over the first 100 px of scroll. The car stops before the reveal and holds its position while the project scrolls beneath it. The final line clears the track before travel resumes.

All 37 Chromium tests passed, including an expanded project with screenshots of the parked car and departure. Build, typecheck, lap, access, budgets, release and snapshots passed. Check the reading and departure timing on a physical phone next.

## Full-height reading and cursor

Bhavesh requested a custom cursor, superseding the earlier cursor restriction. Fine mouse pointers use an outlined racing arrow and a short trail of red and yellow sparks. Touch, forced colors and reduced motion retain system behavior. Each project scrolls over the parked car until the sheet leaves the viewport.

Build, typecheck, access, lap, transfer, release and snapshot checks passed. Chromium passed 37 cases including expanded project scrolling. The cursor test originally sampled after the animation expired. It passed twice after sampling during pointer movement. Check the effect and scroll feel on physical devices next.

## 2026-12-24 · About and Tech stack grey-box

Bhavesh requested centered stops, car beside About, and a shorter profile. Removed Podium, technical notes, public repositories and the education notebook link. The car now parks on the right. Native scroll turns it nose-up, closes in above the cockpit and fades through dark to an inline SVG wheel. Phones fade and reduced motion stays static. The wheel and timing await visual approval. See architecture, design and content for the revised flow.

Typecheck, build, lap, access, budgets, release and standalone snapshots passed. Chromium passed 41 tests using local port 5187 for development because 5173 was occupied. At 1280×800 and emulated 390×844, screenshots of About before and after the handoff matched byte for byte. Physical devices remain unverified. Stop here for visual review before detailed wheel work.

## 2026-12-24 · Cockpit wheel and tyre effects

The supplied dhimasdc9 wheel replaces the sketch. The car and Tech stack share one wheel. A rendered WebP covers direct reading links, reduced motion, data saving and failed downloads. Rebuild assets from the repository root with `blender -b --factory-startup -P scripts/prepare-wheel.py` followed by `node scripts/pack-wheel.mjs`. The wheel is 1,461,732 bytes and has its own 1.5 MB budget alongside the existing car limit. The footer credits both models.

Per request no tests were run for this revision. Visual alignment, wheel handoff, tyre effects and device performance remain unverified.

## About and Tech stack redesign

About uses an asphalt background, a highlighted pit wall line and the parked car. Tech stack centers the wheel between four annotated skill groups. On narrow screens, the groups move below the wheel. The production build passed with the existing large scene chunk warning. Inspected the generated markup. No test cases were run. Device visual review is pending.

## Steering wheel and navbar transitions

The same live steering mesh moves from the cockpit to Tech stack through camera-relative interpolation. The image is used only as a fallback, and skill labels appear later. Navbar clicks during the active pit lane follow the lap while skipping project reading pauses and hiding sheets during travel. Direct page links and reduced-motion behavior remain unchanged.

Typecheck, production build and standalone preview generation passed. No test cases run. Review forward and reverse wheel alignment, navbar travel and interruption on desktop and phone.

## Next session

Wait for explicit preview authorization before any deployment. Review a fresh phone recording if provided. Collect outstanding device and browser results, verify a clean install and confirm domain ownership before production. Return to Prompt 06 for finished projects with evidence.
