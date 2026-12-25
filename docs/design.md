# Art direction and storyboard

**Status:** approved for prototyping. Dimensions and camera estimates are starting points for the grey-box, to be validated in actual browsers.

## Composition

A printed race engineer's test report brought to life in a daylight wind tunnel. The signature object is an original off-white open-wheel car with an offset red stripe, exposed slick tyres, low wedge nose and distinctive split side inlets. A large, upright name spans behind it. The silhouette meets the letterforms around the lower third while key strokes remain legible. Natural contact shadows and concrete surfaces establish scale. A spare header and editorial columns preserve the reading experience.

| Token | Value / application |
| --- | --- |
| Concrete | #C9CCC8, tunnel |
| Asphalt | #1E2226, track and primary dark text |
| Warm white | #FAFAF7, paper background |
| Red | #D62828, airflow trace, racing line, link underline |
| Yellow | #F2C200, occasional functional sector marker; dark text |
| Display | Saira, verify available weights and axes |
| Reading | Atkinson Hyperlegible, verify font licenses and contrast |
| Desktop grid | 12 columns, 64px outer margins, 24px gutters |
| Phone grid | 4 columns, 20px outer margins, 12px gutters |
| Body | 18px desktop / 17px mobile, approx. 1.55 line height |

Use only calibration marks that communicate a real coordinate, position or control state. The red line is the sole recurring graphic motif. Keep familiar navigation visible.

## Copy and layout at first paint

Header: **The Pit Wall** (home), **Work** (when projects exist), **About**, **GitHub**.

H1: **Bhavesh Soni**. Supporting tagline: **Box, box. I've got an idea** Primary link: **View work** when available, otherwise **About me**. GitHub is always visible. Avoid invented racing metrics.

Desktop (1440×900): header 72px tall; name at approximately x64/y140, 140–180px display type depending on measured width, car centered around x820/y475 and occupying ~850×420px. Identity sentence and action aligned at x64 below the scene around y690–780.

Phone (390×844): header 60px, name at x20/y100 in two lines around 64–76px; sentence and direct action follow in reading order. Car staged at x20–370/y355–680. Landscape media uses available height without trapping scroll. Alternate crop if overlap fails: shorten the letters to a two-line block above the full car, with a slightly elevated front view and no overlap; keep both complete.

Approximate plan view, camera positions in meters relative to car, Y up, car forward +Z. Use a 40° vertical FOV initially, adjusted for responsive composition without a sudden FOV change.

## Storyboard

| Moment | 1440×900 | 390×844 | Camera and reverse |
| --- | --- | --- | --- |
| First paint | Matched still, name, navigation, sentence and action | Name and links immediately readable with still below | Eye (7, 1.8, 10), aim (0, 0.8, 0); poster and first live frame registered. |
| Wind tunnel | Full-width hero, fine traces curve around wheels and nose | Simplified traces, pointer effect optional, no hover dependency | Advance gently along a continuous spline; reverse reveals the same traces at the same positions. |
| Exit | Floor line meets asphalt, horizon remains level | Shorter transition, around 0.4–0.7 viewport of native scroll | Move toward elevated oblique view, ending near (9, 9, -7) relative to car; spline avoids tunnel walls; reverse re-enters seamlessly. |
| Planned work | Full-width track with centered project stops and reading sheets | Same centered composition sized for the phone | Arrival reveals the intro; scrolling continues through the concept sketch and stack. |
| About | Immediately after the last stop, car beside the biography | Biography and car remain readable within the viewport | The car replaces the former apex figure; reverse restores the matching pose. |
| Garage | Dark Tech stack section with the cockpit steering wheel | Simple fade into the dark section | Native scroll reversibly turns the car half a turn to point upward, then zooms overhead and fades to `#garage`. Reduced motion is static; direct links skip intervening motion. |

Exit travel should feel continuous, measured against actual scroll anchors, with no artificial dead scroll. Use a stable up vector and avoid banking. Desktop framing is the starting point; phone layout prioritizes readable text.

## Zero-project state

Hero → brief exit with a short red track motif → About → contact. Hide Work links, project depth controls and project anchors. No empty lap or unfinished examples. The direct action leads to About. The default now includes three labeled planned projects. With projects, show the selected first item first and adapt curve markers to the collection size, preserving anchors and native scroll.

## About and contact

Visible heading: **About**. Use the approved personal pit wall introduction and factual profile from the content document. Place the car beside the biography instead of the former apex figure. Add a verified engineering decision only when evidence supports it. A red line finishes under the GitHub/contact link. Use the optional racing anecdote only after personal review.

## Five-second recruiter test

From first paint, identify Bhavesh Soni and ML, locate GitHub, and identify the direct route to work if it exists. Repeat with canvas hidden, at 390px and with reduced motion. The static route should still feel complete.

## Three primary design risks

1. Car hides name or links: keep critical letters and supporting sentence clear; test phone crop and poster registration.
2. Transition feels disorienting: use a stable horizon, shared progress mapping, short mobile travel and actual reverse-scroll testing.
3. Spectacle dominates evidence: make direct anchors persistent and use normal editorial reading flow with clear project results.

## Review

Design Taste suggested the library composition: name and browse action beside one dominant subject, then vary scale in the collection. Retain the user's stipulated fonts, palette and section sequence. The storyboard and camera values above are an original proposal, not verified screenshots. Inspect real layout, peer references where useful and framing during the next stage. Grey-box motion approval pending.

## Current hero and circuit

The name uses a single line of condensed uppercase SVG lettering above two chequered rows, drawn from Bhavesh’s supplied reference in src/wordmark.ts. A text span supplies the heading to assistive technology. The circuit adds grid boxes, a checker stripe, braking references, alternating kerbs and concrete barriers. R adds a single low-resolution reflected view distorted by world-space surface noise at full quality. Double-tap the car on a touchscreen for the same effect. Turning it off disposes the reflection target.
