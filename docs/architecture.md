# Technical architecture

Proposed implementation for the prototype and subsequent production stages. Adapt to the actual code as it evolves.

## Rendering and data

Vite + strict TypeScript + CSS; use a small build-time renderer to emit semantic HTML from validated profile and published project data. JS enhances existing elements. Keep the static path independent from the dynamically imported Three.js/GSAP scene. Vite produces static dist for Vercel; project demos run separately.

```
typed data -> validate/select published entries -> generate static HTML -> Vite build
                                                    |
                             native scroll + DOM anchors -> scene controller
                                                    |
                              curve distance -> car pose + camera pose + active corner
```

Suggested structure at scaffold time:

| Path | Responsibility |
| --- | --- |
| src/content/ | Profile, published project data and validation |
| scripts/ | HTML generation, production checks |
| src/styles/ | Tokens, layout, responsive and accessibility styles |
| src/main.ts | Lightweight UI enhancement, deferred scene entry |
| src/scene/ | Renderer lifecycle, track curve, car, scroll/camera, airflow, quality |
| public/ | Approved shipped media only |
| assets-source/ | Blender and other editable source files |
| tests/ | Playwright, content cases and local fixture data |

Keep modules simple; split only when concrete responsibilities emerge. Use a lockfile and npm unless the actual scaffold selects an existing package manager.

## State and motion

- One source of progress: native document scroll mapped to real section anchors, refreshed after fonts settle and on resize. ScrollTrigger observes progress. No scroll interception or forced snap.
- Use distance along a smooth curve for car and camera poses. Look ahead along the tangent with a stable up vector. Evaluate poses directly instead of accumulating rotation. Wheel roll = signed distance/radius, steering bounded by curvature. Keep the camera out of geometry and avoid wrap jumps.
- One rendering scheduler; pause on hidden/out-of-view, idle when settled, dispose on teardown and handle context loss. Choose only one GLB variant and cap pixel ratio using measured frame time with hysteresis.
- First paint uses a matched responsive poster. Load Three.js after critical content and only when motion/data preferences permit. Failed or opted-out 3D keeps the poster and readable page.
- Batched decorative GLSL airflow passes around body/wheel proxy volumes. Seeded flow study may use p5.js privately. Production uses the existing renderer. Animate highlights and smooth pointer recovery, with native touch scroll.
- Optional R wet-track toggle reversibly changes material/lighting; ignore text input, modifiers and repeated keys. Drop on constrained devices.

## Content interaction

Native radios Soft / Summary, Medium / Case study (default), Hard / Technical adjust depth without shifting focus or losing the active heading. Accessible HTML details serve no-JS. Derive nav, slug anchors and track markers from `src/content.ts` publishedProjects, accepting approved PlannedProject records and existing completed Project records; test 0, 1, 3 and 6 local fixture records. The default collection contains three planned projects. Back, refresh and direct anchors must land correctly.

## Boundaries

No inference on page load. Separate apps own APIs and credentials. Use same-origin API routes where practical, restrict required cross-origin access, isolate host cookies and implement demo payload limits, timeouts, rate limits and spending limits before public inference. Recorded output is visibly labeled. Live errors are explicit.

Production artifacts may include the three approved, clearly labeled planned projects; they must exclude private plans, drafts, fixtures, source models, evidence, scripts containing private data and corresponding source maps. Verify this in the actual output and network requests.

## Stage 04 modules

The entry point in src/main.ts waits for load and a paint opportunity before importing src/scene.ts. Motion, data saving and WebGL 2 capability gate the import. The poster stays visible until a rendered canvas is attached. A stale asynchronous load cannot replace a newer motion choice.

ScrollTrigger and resize events invalidate one animation frame. The scene follows native scroll with 70 ms exponential damping and monotone cubic interpolation between project anchors. The mobile text cutout uses the actual page position. Restored views and jumps larger than a viewport bypass easing. Once settled, visible airflow and a gentle camera orbit request more frames. The camera and interpolation live in src/lap.ts, with the tunnel strip and road in src/tunnel.ts and src/circuit.ts. The decorative field in src/field.ts supplies the batched geometry in src/airflow.ts.

FrameQuality in src/quality.ts compares one-second samples after warm-up. Four seconds below 25 fps reduce resolution and strand count. Ten seconds above 40 fps restore a tier. Eight seconds below roughly 14 fps at minimum quality switch to lightweight animated airflow over the poster. Wet mode is available on the full quality tier on desktop and mobile. Validate thresholds on physical devices.

## Project stops

The route uses distances along the forward part of the spline. Center each project stop and its reading sheet in the viewport. About follows immediately after the last stop, with the car beside the biography in place of the former apex figure. Kerbs and their paint share the same distance ranges.

The planned collection opens directly on the first stall. The scene reads each heading and paints it onto the road. The car stops when the next article reaches 76% of the viewport height. The reveal starts after the car arrives and the article crosses 73%. The sheet scrolls over the car. The car stays parked until the bottom of the article clears the top of the viewport. The measured article height includes expanded concept details.

The article remains in document flow. Its red rule expands from the centre, a clipped background opens downwards and the text fades in. CSS transitions reverse with the arrival state and keyboard focus skips the animation. Only an active scene adds space between stops and animates the panels. Reduced motion, no JavaScript and failed models keep the complete descriptions inline. Completed case study fixtures retain their separate depth controls.

## About to garage

After About, native scroll drives a reversible half turn until the car points upward, followed by an overhead zoom into the dark `#garage` Tech stack section. The same live steering mesh moves from the cockpit to Tech stack through camera-relative interpolation; the image serves only as a fallback. Reveal the skill labels later and reverse the movement on return. Rear contact patches leave rubber and smoke according to travel and steering, with lower intensity in wet mode. Reduced motion presents a static state. Direct links to About or `#garage` skip intervening animation and land at the requested content. Keep all content readable without the scene.

When a navbar link is clicked while the pit lane is active, follow the lap to its destination, skipping project reading pauses and hiding project sheets during travel. Direct page links and reduced-motion behavior remain unchanged.
