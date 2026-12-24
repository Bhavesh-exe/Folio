# The Pit Wall release checklist

Local preparation only. No Vercel project, domain ownership, DNS records or live deployment were verified. The workspace currently has no initialized Git repository.

## Local checks

1. Use Node 24 or the locally tested Node 26. Run `npm ci` on a clean checkout with registry access. Preserve the existing working installation when offline.
2. Run `npm run typecheck`, `npm run build`, then `npm run check:access`, `npm run check:lap`, `npm run check:car`, `npm run check:budgets` and `npm run check:release`. The release check builds a test production origin and a preview in memory. It leaves dist untouched.
3. Run `npm test` with ports 4173 and 5173 free. The [quality workflow](../.github/workflows/quality.yml) installs Chromium and runs the suite, including direct fixture links and no-WebGL access. Review the [remaining phone and browser checks](quality.md) before launch.
4. Inspect dist and the [social card](../public/social.png). Regenerate the latter with `bash scripts/social-card.sh` using rsvg-convert and Liberation Sans when the poster changes.

## Preview after approval

- Use the project root, Vite, Node 24, install command `npm ci`, build command `npm run build`, and output directory `dist`. These commands and [header rules](https://vercel.com/docs/project-configuration/vercel-json) are in [vercel.json](../vercel.json). Keep tests/fixtures.ts available to the build. Only dist belongs on the public site.
- Deploy to the preview environment only. Check for noindex on the homepage and 404. The preview has no public sitemap or canonical URL. Test an unknown path for HTTP 404, inspect the actual response headers, check WebAssembly decoding and confirm one GLB per enabled visit. Hashed JS and CSS should be immutable. HTML and stable media paths should revalidate.
- Test About, GitHub, keyboard focus, motion off, phone scrolling and a return to the top. Confirm the preview contains the three approved projects labeled Planned, with illustrative interactions and no project links or results, and no fixture projects. Do not promote a noindex preview as the production build.

## Production and DNS after separate authorization

1. Confirm the intended domain and ownership. If bhavesh.page is confirmed, use it as the apex and redirect www to it. Save current records and the previous healthy deployment. Follow [Vercel's project-specific DNS instructions](https://vercel.com/docs/domains/working-with-domains/add-a-domain). Preserve email and unrelated records. Do not add a wildcard.
2. Set SITE_ORIGIN to the approved bare HTTPS origin in production only. Ensure [VERCEL_ENV](https://vercel.com/docs/environment-variables/system-environment-variables) is available during the build. Only production with a configured origin emits an indexable homepage, canonical URL, absolute social image URLs and sitemap. Keep credentials out of client variables.
3. Build for production and verify HTTPS, www redirect, canonical, robots.txt, sitemap.xml, social.png, custom 404 and phone fallback before sharing. Verify any future demo hosts independently. Each demo owns its deployment, compute, credentials and limits.
4. If launch checks fail, use [Vercel rollback](https://vercel.com/docs/instant-rollback) to restore the recorded healthy deployment. If DNS was changed incorrectly, restore only the affected records from the saved values. On a first launch without a previous deployment, remove the failed domain assignment and restore its previous routing. Recheck HTTPS and navigation.
