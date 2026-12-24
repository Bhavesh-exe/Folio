# Verification and release

Targets are from the brief. Measurements are pending until working code exists.

| Budget | Target | Evidence |
| --- | --- | --- |
| Desktop/mobile car | 60–80k / up to 40k evaluated drawn triangles | Blender evaluated counts and loader check |
| Combined shipped 3D files | <2 MB | Actual GLB and texture byte totals |
| Initial JS before 3D | ≤100 KB gzip | Build size and waterfall |
| Mobile poster | ≤180 KB | File bytes |
| Desktop / phone animation | Aim 60fps / stable ≥30fps | Frame traces and real-device description |
| LCP / CLS | ≤2.5s / ≤0.1 | Three cold runs, median and range |
| INP | ≤200ms at field p75 when available | Field data; lab interaction traces separately |

Track decoder bytes separately; only one GLB variant per visit. Check memory and listeners after five laps and record stalls.

## Test matrix

- Clean install, strict typecheck, content validation, test runner, production build and asset budget checks.
- 320px, 390×844, 768×1024, 1440×900, landscape and 200% zoom. Check name, typography, poster alignment, touch, contrast, focus, headings and sticky overlap.
- Keyboard, no JS, unavailable WebGL, failed GLB, reduced motion, automatic mobile motion, animated fallback, slow network, background/resume, context loss.
- Fast scroll, reverse, refresh at anchors, direct project links, Back navigation, different content counts and depth switch focus/position.
- Check the default three clearly labeled planned projects, zero-project output, and private-fixture exclusion from HTML, JS, source maps, metadata and sitemap. Verify plans have no project links or results and interactions are illustrative.
- Test every visible link and claim; automated accessibility checks plus manual inspection. Browser emulation is not proof of physical phone performance.
- Recruiter test: name, field, GitHub, strongest work where available and direct reading route in five seconds.

Record each issue with observed symptom, device/viewport, timestamp if actual recording exists, severity, likely cause, fix and recheck. Mark blocked/untested. Fix highest-impact issues first and capture before/after evidence.

## Assets

Maintain a manifest as assets are acquired (source URL, author, license, attribution, web redistribution rights, modifications, shipped bytes, role). Keep editable Blender versions outside public files. Render front/rear three-quarter, side, top/oblique and mobile hero; verify pivots, contact, normals, transforms and triangle counts before approval. Validate optimized desktop and mobile GLBs in the actual Three.js loader; test roll and steering and produce matching posters.

## Release

Prepare static production output and CI for clean install, typecheck, content validation, tests, build, budgets and deep-link/no-WebGL smoke checks. Verify metadata, social preview, favicon, canonical, sitemap, 404, cache and headers. Keep preview out of indexing. Proposed canonical apex bhavesh.page, www redirect and independent projects at slug.bhavesh.page contingent on ownership. Obtain actual provider DNS values, preserve unrelated records, verify HTTPS and rollback. Preview and production deploy only with applicable authorization, and DNS changes only with authorization.

## Stage 07 review · 24 December 2026

The recruiter check was a source inspection. The initial HTML includes Bhavesh Soni, the machine learning sentence, a GitHub link and an About action. The connected GitHub username matched Bhavesh-exe. Public page reachability was not established. No finished work or unconfirmed personal story appears in production. The car poster and all copy survive without the canvas. A timed human review is outstanding.

No phone recording was supplied. The earlier camera study is a software projection. There are no capture timestamps or recorded performance findings. The following issues were identified in source.

| Priority and scope | Before and likely cause | Change and evidence |
| --- | --- | --- |
| High · direct reading links | Opening About or Contact triggered the scene import and model request behind the text. Startup ignored the anchor. | Delay startup until returning toward the scene. The entry-module test creates zero canvases at both anchors and one on return with a simulated WebGL failure. |
| High · keyboard | The zero-project build emitted no skip link. Neither section had a focus target. | Render Skip to About or Skip to projects with a focusable destination. Checked output for 0, 1, 3 and 6 projects. Tab and Enter need browser confirmation. |
| Medium · phone | The toggle and header links could shrink to roughly 20px in height. | Set 44px minimum heights on navigation and depth controls. Use the brand mark alone on short narrow screens. Check wrapping on hardware. |
| Medium · zoom and landscape | Wrapped sticky controls could cover a focused project link, particularly on short screens. | Disable sticky positioning at heights up to 520px. Reserve top space for focused links and summaries elsewhere. Verify at 200% zoom. |
| Medium · recovery | A malformed GLB served with HTTP 200 stayed in memory after parsing failed, so retries reused it. | Clear only the failed cached request. Added a Playwright retry case. Browser run pending. |

### Reproducible checks

Run `npm run build`, then `npm run check:access`, `npm run check:budgets`, `npm run check:lap`, `npm run check:car` and `npm run typecheck`. All passed. The access check covers generated markup and fixed color pairs. Body contrast on paper measured 15.31 to 1, caption 8.55, white on red 5.01 and blue focus on paper 5.85. Live backgrounds and rendered focus need inspection.

Node gzip estimates for the served build, in bytes, before and after the repairs follow. These exclude HTTP headers and cache effects. Vite uses a different gzip estimator.

| Resource | Before | After |
| --- | ---: | ---: |
| Static path with JS, initial gzip | 1,590 | 1,704 |
| Additional deferred JS gzip | 207,879 | 207,891 |
| Total enhanced JS gzip | 209,469 | 209,595 |
| Phone poster | 26,352 | 26,352 |
| Phone GLB | 197,708 | 197,708 |
| Desktop GLB | 676,232 | 676,232 |

The decoder source alone is 7,812 gzip bytes and is bundled in the deferred JS. Both models total 873,940 bytes on disk. No-JS uses no script execution or model. The offline snapshots embed both variants and cannot measure transfer. No fixture markers were found in dist.

### Release checks still open

Playwright discovered 29 tests. The server could not bind to localhost and Chromium denied socket initialization. Browser access and Impeccable screenshot and alignment tools were unavailable. No tests executed in a browser. Run the test matrix above, including real keyboard and touch use, static and enhanced screenshots, browser accessibility inspection, slow model loading, background/resume and five-lap memory and listener checks. Verify one GLB in the waterfall. Collect three cold loads per path and device with median and range, LCP, CLS, interaction traces, frame distributions and stalls. Field INP needs real traffic. No browser timings or FPS estimates are reported.
