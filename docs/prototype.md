# Local lap review

Current snapshots use the v04 hybrid car. Older camera projections use v02. Fixture projects are synthetic and excluded from the production site.

## Start locally

For immediate review, open the local snapshots in a browser. The current portfolio is at `.preview/index.html`, the zero-project view is at `.preview/empty.html` and the three-fixture lap is at `.preview/lap.html`. All three include their own assets. Run `npm run snapshot` with Node 26 to rebuild them after edits. The standalone files embed both models and the font. Use the served production build for transfer measurements. Press R with desktop motion enabled at full quality to compare wet and dry surfaces.

The local `.preview/exit.mp4`, `.preview/desktop.png` and `.preview/phone.png` show the camera path through the zero-project exit. These are one-off software projections with simplified lighting and no page overlays. Browser screenshots are still pending.

For current source, open a terminal in the project root. On a fresh checkout install dependencies with `npm ci`. If dependencies are already present, go straight to the dev command.

```sh
npm run dev -- --host 0.0.0.0
```

Open `http://localhost:5173/` for the default three planned projects. In the development server, use `http://localhost:5173/?fixtures=1`, `?fixtures=3`, and `?fixtures=6` to review the corresponding local fixture counts. These fixture queries are for development only; the production build should show no fixtures, including when a query is supplied.

Stop the dev server before running the suite. Playwright starts its own servers on ports 5173 and 4173. Set CHROMIUM_PATH if your Chromium executable is outside /usr/bin/chromium.

```sh
npm run typecheck
npm run check:car
npm run check:lap
npm run build
npm run test
npm run preview
```

Open `http://localhost:4173/`. Check the three planned projects and verify that fixture content is absent from the built output and production preview. Report failures rather than treating a successful server start as proof of a pass.

## Test on a phone on the same private network

1. Connect the computer and phone to the same trusted Wi-Fi. Start the development server with the host command above; keep the terminal open.
2. Find the computer's private LAN IPv4 address in its network settings (on Linux, `hostname -I` can help). On the phone, open `http://<LAN-IP>:5173/`, replacing `<LAN-IP>` with that address. Use the fixture query URLs above to review project counts.
3. If the page is unreachable, check that both devices share the network, the server is listening on port 5173, and the computer's firewall and Wi-Fi client isolation allow the connection. Do not open a public tunnel. Stop the server with Ctrl+C when finished.

For a production preview on the phone, run `npm run preview -- --host 0.0.0.0` and open `http://<LAN-IP>:4173/`. Confirm the preview is serving the current build. Network access is limited by the local network and firewall configuration.

## Motion review and approval

Review the default planned-project page and each fixture count on desktop and a physical phone. Record browser, device, viewport or orientation, date, and whether motion or reduced motion was enabled. Check:

- First paint communicates the name, field and GitHub; work links and controls appear only when projects exist. Content remains readable without JavaScript or WebGL.
- Fast flicks and slow scrolling stay responsive; the car and camera follow the same progress, the horizon stays stable and the camera does not enter geometry. Reverse scroll retraces the same path without jumps or rotation drift.
- Jump to a project, refresh its deep link, and use browser Back. Each lands at the expected heading with text available independently of the camera.
- Rotate the phone in both directions and repeat scrolling and project jumps. Check that the compact scene does not obstruct reading or trap native scroll.
- Switch Soft, Medium and Hard while a project is active; the heading, keyboard focus and track position remain stable. Check absent details are hidden and Medium is the default.
- Turn motion off, enable the operating system's reduced-motion preference, and check keyboard navigation, visible focus and the static reading path. Test motion on again.
- Inspect the production preview and built files for fixture or draft leakage. Record any limitations or untested cases.

Capture screenshots or a short local recording of representative transitions, and note observed problems with device, steps, expected and actual behavior. Record check results and the evidence location in [status.md](status.md), including failures and rechecks. Ask Bhavesh to approve the actual feel; do not mark motion approved based on automated checks or browser emulation alone.
