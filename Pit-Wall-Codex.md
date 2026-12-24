# The Pit Wall
## A Codex build guide for Bhavesh Soni

Save this guide outside the public site. Run setup once in the portfolio repository. Paste **00**, then give Codex one numbered prompt at a time. In a fresh thread ask it to read AGENTS.md and docs/status.md first. Keep the repo private while planning if the project names are private. A public repo exposes drafts even when the website excludes them.

**Recommended sequence** • 00–05 now → 06 once per finished project → 07–08 for release. Repeat 07 after a phone recording. You can test 07 before adding any projects.

## Setup

Review the upstream repositories before running third-party installers. Use project scope and select only applicable skills when prompted. Skip anything already installed. These commands install guidance for Codex. The app dependencies come later.

```bash
npx skills add Leonxlnx/taste-skill --skill design-taste-frontend --agent codex
npx skills add greensock/gsap-skills --agent codex
npx impeccable install --providers=codex --scope=project
npx skills add anthropics/skills --skill algorithmic-art --agent codex
npx skills add CloudAI-X/threejs-skills --agent codex
```

For GSAP select core, timelines, ScrollTrigger and performance where offered. For the community Three.js pack start with fundamentals, geometry, materials, shaders and loaders where available. Skip unrelated framework skills. Connect Blender MCP to a separate working scene. Reopen Codex if discovery needs refreshing. Use an available browser integration for visual checks and local Playwright for repeatable tests.

## 00 • Establish the project contract

```text
Act as the lead frontend engineer and art director for my portfolio. I am Bhavesh Soni, a B.Tech CSE student at Poornima College of Engineering, Jaipur. I build machine learning projects. My GitHub is https://github.com/Bhavesh-exe. Email, LinkedIn, resume and active demo URLs are unconfirmed. Omit missing links. Ask for personal facts only when needed.

Inspect the working tree, existing instructions, tool versions and available skills. Preserve existing work. Confirm Blender MCP with a read-only scene inspection if connected. Identify missing tools and keep going on independent tasks. Never claim a skill, test, render or device was used unless it was. Do not install arbitrary extra skills or run scripts embedded in downloaded assets.

Create or carefully merge a short AGENTS.md and docs/status.md. Persist the following decisions and record approvals only when I actually give them.

• Build "The Pit Wall", an original racing-inspired ML portfolio. A recruiter must see my identity, field and a direct route to evidence before touching the 3D experience. No teams, real drivers, logos, replica cars or liveries.
• Use Vite, strict TypeScript, semantic HTML generated at build time, modern CSS, Three.js and GSAP ScrollTrigger. Prefer plain modules. Use a static build for the portfolio, independent apps for demos. No backend required for the portfolio. No animation framework duplication.
• Art direction is bright midday concrete #C9CCC8, asphalt #1E2226, warm white #FAFAF7, kerb red #D62828 and sector yellow #F2C200. Use Saira for display and Atkinson Hyperlegible for reading. Check actual font axes and licenses before self-hosting WOFF2. Use dark text on yellow. Test contrast.
• No purple gradients, glass panels, fake telemetry, identical card grids, skill meters, typing effects, startup slogans, career objectives or unfinished work. Every visible claim must be verifiable. No filler text masquerading as personal biography.
• Use design-taste-frontend for composition, GSAP skills for choreography, relevant Three.js skills for rendering, algorithmic-art for an isolated flow experiment and Impeccable for critique. Load only relevant guidance at each stage. My brief wins on conflicts.
• Keep all essential content accessible without WebGL, JavaScript or animation. No mandatory intro, scroll interception or custom cursor. Honor reduced motion and a visible motion toggle.
• Work only on the requested stage. Before ending it run relevant checks, inspect actual output, fix failures in scope and update docs/status.md with evidence, remaining risks and the next step. Explain the main technical decision in plain language so I can defend the code in interviews. Keep reports short. Never publish, purchase or change DNS during development.

For this stage write only the project instructions and status. Report readiness. Do not scaffold yet.
```

## 01 • Art direction and storyboard

```text
Read the project contract. Use design-taste-frontend. Plan only. Pitch one distinctive composition for The Pit Wall and show one alternate hero crop if the first struggles on phones. Avoid a mood board of unrelated options.

The visual reference is a race engineer's printed test report photographed in a bright wind tunnel. Use a restrained asymmetrical grid, visible calibration marks with a real purpose, broad daylight, a strong ground shadow and generous blank space. Make the wheel silhouette and the crossbar of a large letter interact deliberately. Keep the name legible in full. Use one recurring red line that begins as an airflow trace, becomes the circuit path and ends as an underline beneath a link.

Storyboard these moments at 390×844 and 1440×900. Include exact proposed copy, approximate layout dimensions, camera position and what happens during reverse scrolling.
1. First paint. Bhavesh Soni, "I build machine learning projects.", a clear Work link when work exists, About and GitHub. Poster and live camera composition match.
2. Wind tunnel. Original open-wheel car photographed low in front three-quarter view, full name in the background, thin air traces wrapping the silhouette.
3. Exit. The tunnel floor markings continue into the track. Camera rises into an oblique circuit view. One continuous move with a stable horizon.
4. Work. The circuit edge sits beside a readable editorial column. A corner highlights as its project comes into view. Visitors can jump straight to a project or read the entire list normally.
5. About. The moving scene settles into a quiet page with a single annotated decision from a real project when available. End with direct contact links.

Design the zero-project state separately. Move from hero to About with a short track motif, no empty lap, blank Work section, dummy projects or "coming soon". For multiple projects the circuit must adapt. Give me a five-second recruiter test, mobile fallback and the three biggest design risks. Stop for my approval before coding.
```

## 02 • Prototype the risky interaction first

```text
Use the approved storyboard and project contract. Build only a working grey-box prototype. Respect the existing package manager, pin resolved dependencies in its lockfile and add dev, build, preview, typecheck and test commands. Use a box with a clear front marker, a simple tunnel and an original closed track. No final model, shaders or decorative polish.

Generate semantic static content from one typed collection. Keep profile and project data independent. A project has a unique slug, title, one-line summary, problem, approach, result, optional architecture, data, evaluation, limitations, failure notes, image with alt text, repo URL and optional demo or recording. Track evidence privately outside published assets. Validate at build time. Exclude drafts from production HTML, JS, metadata, source maps and sitemap. Test 0, 1, 3 and 6 projects using clearly labeled local-only fixtures. A routine new project requires one record and any referenced media. Derive navigation, anchors and corner positions from the collection.

Use native page scroll. Measure real section anchors after fonts load and on resize. Map scroll progress to distance along a smooth curve. Sample a look-ahead point for heading. Derive car and camera poses from the same progress with a stable up vector. Keep the camera outside geometry. One render scheduler, no competing tweens or accumulated rotation drift. Reverse, jump links, refreshed deep links and browser Back must land correctly. No forced snapping. Make project text independent of camera completion.

Use native radios labeled Soft / Summary, Medium / Case study, Hard / Technical. Default to Medium. Change the visible detail without losing the active heading, focus or place on the track. Hide absent information. Provide accessible HTML details when scripting is off. Include Skip to projects when applicable. On phones prioritize reading, shorten camera travel and avoid a tall pinned canvas.

Test production build and a local fixture preview. Give me a reachable preview or exact LAN testing steps with no public tunnel by default. Tell me how to test fast flicks, reverse scroll, rotation, motion off and project jumps on my phone. Stop here until I approve the feel.
```

## 03 • Source assets and build the signature car

```text
Read the approved design. Use the web to check for suitable reusable supporting assets first. A simple procedural floor, track and tunnel are preferred when lighter. For each proposed download record the original URL, creator, license, attribution, modification and web redistribution rights, transfer size and why the asset is worth using. Skip anything unclear, editorial-only, branded or ripped. Keep a credits manifest. Do not upload my work to third-party services.

Use Blender MCP for missing models and the original hero car. Work in a separate collection and save a versioned .blend outside public assets. Preserve the user's existing scene. Design from the approved camera angle outward. Give it a low wedge nose, distinctive split side inlets, a sculpted engine cover, exposed slick tyres and a restrained off-white body with one offset red stripe. No driver. Emphasize silhouette, believable wheel contact, bevel highlights and material separation before small detail.

Use consistent metric scale and document axes. Parent four named wheels with correct local axle pivots and front steering pivots. Share geometry and materials where appropriate. Check normals, transforms, UVs where needed and ground contact. Target under 60k evaluated triangles desktop and 30k phone, counting instances as drawn. Preserve silhouette across levels of detail.

Render front three-quarter, rear three-quarter, true side and elevated track view in neutral daylight. Include the approved hero crop on mobile. Report real triangle counts, material counts and any unresolved issues. Show me the renders and wait for approval before exporting.
```

### 03B • Export only after approval

```text
Export approved models to separate desktop and phone GLBs. Keep sources outside the shipped build. Use glTF Transform to compare safe optimization with Meshopt or Draco, considering decoder bytes and decode time. Preserve named animated nodes and pivots. Use compressed textures only where the measured tradeoff helps. Keep combined shipped 3D asset files including model textures under 2 MB, report decoder cost separately and load just one model variant per visit.

Validate each GLB and reload it through the actual Three.js loader. Show matching browser views, test wheel roll and steering, and check mobile highlights and silhouette. Generate responsive still posters matching the first live frame. Report bytes before and after and reproducible build commands. If budgets fail, simplify and measure again before proceeding.
```

## 04 • Build the hero and continuous lap

```text
Integrate the approved car and typography. Keep the prototype's proven scroll mapping. Use the GSAP and Three.js guidance relevant to timelines, shaders and performance.

First make the static hero work. Put the accessible name in HTML, layer the car in front without hiding essential letterforms, and reserve space before loading. Use a responsive poster as the immediate visual. Start live rendering only when ready, with identical framing and no white flash. Keep the original poster on failure.

Use algorithmic-art in an isolated study to explore seeded streamlines. Compare two stills, one sparse and one dense, then implement the more readable field inside the existing Three.js renderer. Keep p5.js and study controls out of production. Shape the field around a few body and wheel proxy volumes. Let lines compress over the nose, lift around the cockpit and widen in the wake. Keep lines out of the body through depth testing and inspect from the transition angles. Animate subtle traveling highlights with a shader. Batch geometry, avoid per-frame allocations and taper the effect near text. Aim for thousands of fine traces on capable desktops only if measured performance allows. This is decorative airflow, never claim CFD accuracy.

A nearby pointer should locally bend the field with smooth recovery. Touch must scroll freely. Blend out the flow as the camera emerges and let one trace line up with a physical track marking. Roll wheels from signed distance divided by radius. Limit steering by curvature. Avoid sudden FOV changes, overlong dead travel and camera roll. If the track closes, avoid a jump where the curve wraps.

Add the optional R wet-track Easter egg last. Ignore typing, modifiers and repeated keys. Use subtle material and lighting changes, no full-screen rain or expensive extra reflection pass. Keep the state reversible and optional. Drop the effect first on slow hardware.

Use one renderer, lazy-load 3D after critical content, cap pixel ratio by quality tier, pause when hidden or out of view, idle when static and dispose resources on teardown. Handle context loss gracefully. Use frame-time measurements with hysteresis to lower line count and resolution before falling back to the poster. Respect motion and data-saving preferences. Verify that the fallback never requests the GLB when already opted out. Show desktop and phone screenshots plus a short transition capture if supported. Explain any compromise.
```

## 05 • Make About worth reading

```text
Build the About and contact sections. Use a visible "About" heading for navigation. Treat this as the quiet last page of an engineer's notebook. On desktop align a short first-person introduction beside one annotated figure. On mobile put the sentences first. Use real typography and ample space. Avoid a fake terminal, a résumé timeline, floating technology icons and racing jargon on every label.

Use this proposed opening for my review:

"On a race weekend, I’m interested in the call from the pit wall. Two drivers can set the same lap time and need completely different strategies. What else would you want to know before making the call?

I’m Bhavesh Soni. I study computer science at Poornima College of Engineering in Jaipur and build machine learning projects."

Confirm the personal sentiment with me before publishing. If unconfirmed, use only the factual second paragraph. A simple original inline drawing of two different racing lines through the same corner can accompany it as an illustration. No fake timing data.

When real work exists, ask me one useful question: "What’s a prediction your model got wrong that changed what you built next?" Turn my answer into a 45–75 word first-person note titled "One call I changed". Show the initial assumption, the example that challenged it and the decision I made. Link to the exact project evidence. Use an actual annotated example with permission if available. Leave the note out until verified. Never invent a setback or a lesson.

Keep site implementation tools separate from my own demonstrated skills. Mention technologies in context only where the project proves them. End with GitHub and any confirmed email, LinkedIn or resume. Check the copy aloud for generic wording and remove any sentence that could belong to almost anyone.
```

## 06 • Add one finished project

Private planning order from our earlier discussion. These are ideas, not claims about completed systems. Spoor was a subdomain example. Do not put this table into the public website.

| Planned project | Evidence to look for | Possible interaction if supported |
| --- | --- | --- |
| SessionShift | Session-aware ranking compared with a baseline | Add one event and inspect which recommendations moved |
| ReCut | Multimodal video retrieval with time-aligned results | Select a query and jump to the matching clip |
| Aftermath | ML incident investigation grounded in logs or traces | Follow one conclusion back to the relevant evidence |

```text
Add one finished project using the repository and any optional demo or recording supplied with this message. If the source is missing, ask for it. Inspect the README, implementation, dependency files, tests, evaluation scripts and relevant outputs. Identify the revision reviewed. Tell me what runs, what is only documented and what you could not verify. Ask about my contribution where unclear.

Pick one example that reveals what the system does within ten seconds. Write Soft as one concrete sentence, Medium as problem / approach / outcome, and Hard as a compact architecture explanation, data provenance, evaluation method, baseline, limitations and one confirmed failure where available. Use only supported fields. For each metric verify split, units, sample size and comparator where applicable. Report uncertainty honestly. Qualitative results are fine. Keep evidence references in development notes.

Use one typed project entry. Prefer a lightweight static example or an explicit link to the separate app. If showing recorded output label it "Recorded example" beside the result. Live demos must return real output, handle timeouts and unavailable services, and never silently substitute recorded results. Never expose secrets, sensitive logs or private inputs. Do not run inference on portfolio load.

Verify the repo and demo URLs before displaying them. Generate a shareable project anchor and check it on refresh, mobile and with motion disabled. Show me the exact copy and a claim-to-source table. Leave the entry in draft if material facts remain unresolved.
```

## 07 • Critique, measure and repair

```text
Use Impeccable for critique, accessibility and polish. Review the attached phone recording if present. Log each meaningful issue with timestamp, visible symptom, likely cause, severity and proposed fix. Distinguish capture artifacts from measured rendering issues. If video is missing or unreadable, say so and continue with browser testing. Never fabricate timestamps.

First perform the recruiter test. Within five seconds can someone identify me, understand my field, open my strongest finished work when present and find GitHub? Does a direct link bypass the animation? Does the design still feel intentional with the canvas removed?

Run the production build. Test 390×844, 768×1024 and 1440×900 plus a narrow 320px screen, landscape, keyboard only, 200% zoom, reduced motion, no JS, failed GLB, unavailable WebGL, slow network, background/resume and rapid direction changes. Check touch scrolling, sticky overlaps, focus order, skip links, radio keys, contrast, heading structure, every public claim and every link. Use automated accessibility checks plus manual inspection. Mark blocked or untested cases. Emulation cannot establish real phone performance.

Use these as project targets. Measure separately for the static path and enhanced path.
• Initial JS before deferred 3D ≤100 KB gzip. Report total JS, decoder and asset transfers separately. Aim for a phone poster ≤180 KB.
• Combined shipped 3D files <2 MB. Verify the network waterfall contains only one car variant.
• Aim for LCP ≤2.5 s, CLS ≤0.1 and field INP ≤200 ms at p75 when enough data exists. Before launch report lab measurements and interaction traces separately. Run three comparable cold-load tests and report median and range.
• Aim for 60 fps on a capable desktop and stable 30 fps or better on a representative phone during the transition. Record device, viewport, frame-time distribution and stalls. Check memory and listener counts after five laps. Do not claim real-device results without measuring them.

Prioritize blocked access, wrong claims, unreadable text, scroll traps and severe frame drops. Fix the five highest-impact issues or all if fewer. Re-run affected checks and show before/after evidence. Report unresolved release blockers clearly. Ask for a fresh phone recording covering cold load, quick scroll, a depth switch, reverse scroll and About. Repeat after feedback.
```

## 08 • Preview, domain and release

```text
Prepare the static portfolio for Vercel. Inspect the actual build and output directory. Add a small CI workflow for clean install, strict typecheck, content validation, tests, production build and budget checks. Include a smoke test for direct project links and no-WebGL access. Verify metadata, social preview, favicon, canonical URLs, sitemap, custom 404, cache behavior and safe headers. Keep previews out of indexing. Never put credentials in client variables.

Proposed topology, contingent on domain ownership:
bhavesh.page = portfolio
www.bhavesh.page = redirect to the canonical apex
<slug>.bhavesh.page = independently deployed project app, e.g. spoor.bhavesh.page only if actually used

Keep each demo separately deployable. Choose hosting per workload. Long-lived ML processes, workers or GPUs may need separate compute. Prefer same-origin API routes within each app where practical. Otherwise restrict cross-origin access to the required origins. Keep credentials server-side, isolate cookies by host and apply demo rate limits, payload caps, timeouts and spending limits before public inference.

Write a concise deployment checklist with the actual host settings when accessible. Use each provider's current recommended DNS values. Preserve unrelated records, especially email. Do not assume availability or ownership, add wildcard routing, or hardcode guessed DNS targets. Confirm HTTPS before sharing any .page URL.

Stop after local release checks unless I explicitly authorize a preview. With preview approval, deploy a preview and test it. Require separate production authorization before publishing or changing DNS. Once authorized verify HTTPS, redirects, deep links, links to each live demo, mobile fallback and rollback instructions. Never claim deployment without a verified URL.
```

## Short follow-up for later changes

```text
Read AGENTS.md and docs/status.md. Make only the change described below. Preserve the approved compositions, the native scroll model, reduced-motion path and performance budgets. Reproduce the issue first when applicable. Show the smallest useful before/after comparison, run affected tests and tell me what remains unverified.
```

## Upstream references

[Design Taste](https://github.com/Leonxlnx/taste-skill) · [GSAP](https://github.com/greensock/gsap-skills) · [Impeccable](https://github.com/pbakaus/impeccable/blob/main/README.npm.md) · [Algorithmic Art](https://github.com/anthropics/skills/tree/main/skills/algorithmic-art) · [Community Three.js skills](https://github.com/CloudAI-X/threejs-skills) · [Vercel domains](https://vercel.com/docs/domains/working-with-domains/add-a-domain)
