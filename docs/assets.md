# Car review and credits

## Original v02 archive

The original Pit Wall car was modeled for this portfolio in Blender 5.3 with [car.py](../assets-source/car.py). The body, slicks, wheel assemblies, wings, suspension, lighting and review floor use procedural geometry and materials. No third-party assets were downloaded or incorporated. The [Poly Haven smooth concrete floor](https://polyhaven.com/a/smooth_concrete_floor) was considered and omitted to avoid a texture transfer. No external attribution or texture files are required for these scenes.

| Editable source | Evaluated triangles | Car materials | Budget |
| --- | ---: | ---: | ---: |
| [Desktop v02](../assets-source/pit-wall-v02-desktop.blend) | 36,530 | 6 | <60,000 |
| [Phone v02](../assets-source/pit-wall-v02-phone.blend) | 12,754 | 6 | <30,000 |

Each scene has a dedicated Pit Wall collection. Count every mesh occurrence after modifiers, including shared wheel geometry. Exclude the studio floor, camera and lights from export. The phone version reduces bevel segments and the number of samples around the tyre and body sections. Solid materials need no texture UVs.

One Blender unit is one metre. Forward is −Y, up is +Z, and the driver's left is +X. Wheel_FL, Wheel_FR, Wheel_RL and Wheel_RR roll about local X at a radius of 0.36 m. Steer_FL and Steer_FR turn about local Z. Check axis conversion in the Three.js loader before applying animation. The open red stripe faces outward. All other mesh parts passed closed-volume orientation checks. Each tyre touches Z = 0.

## Review renders

[Front three-quarter](../assets-source/review/front.png) · [Rear three-quarter](../assets-source/review/rear.png) · [Side](../assets-source/review/side.png) · [Elevated](../assets-source/review/track.png) · [Phone crop](../assets-source/review/mobile.png)

The phone image uses the 390 × 844 aspect ratio at double resolution. These are neutral studio renders. Browser framing, transfer sizes and animated pivots are checks for stage 03B.

## Rebuilding

Run in a fresh background process from the repository root. Change the version in the generator before saving further design revisions. The following commands regenerate v02 and overwrite the corresponding review images.

```sh
blender --background --factory-startup --python-exit-code 1 --python assets-source/car.py -- desktop
blender --background --factory-startup --python-exit-code 1 --python assets-source/car.py -- phone
```

## Approved v02 export

Bhavesh approved the design on 2026-12-24. Blender joined rigid parts within each parent, reducing the Three.js mesh count from 136 to 21 per variant. glTF Transform was unavailable offline. The export uses Meshoptimizer 1.1.1 directly and checks every decoded buffer against its original bytes. The files use EXT_meshopt_compression and have no external textures.

| Variant | Raw bytes | Joined bytes | Shipped bytes | WebP bytes |
| --- | ---: | ---: | ---: | ---: |
| Desktop | 1,039,220 | 1,090,604 | 676,232 | 57,118 |
| Phone | 241,132 | 286,976 | 197,708 | 26,352 |

Both assets together use 873,940 bytes. The Three.js Meshopt decoder module measures 29,256 bytes or 7,812 gzip before bundling. It ships inside the deferred scene. In one local warm Node GLTFLoader measurement, joined desktop and phone parsed in 3.09 and 0.94 ms respectively. Compressed desktop and phone took 2.29 and 1.15 ms. These single samples include parsing and decoding, exclude network and GPU upload, and vary per run.

Both loaded variants measured 2.147 × 1.067 × 5.1235 m in Three.js XYZ. Wheel roll uses local X, front steering uses Y. The loader check rotated each wheel 45° and each front steering pivot 30° with zero measured pivot drift. The Blender posters use the live camera parameters at the two reference aspect ratios. Browser lighting, poster alignment and network transfer still require browser review.

## V03 hybrid

Based on [2026 Formula 1 Car](https://sketchfab.com/3d-models/2026-formula-1-car-900b2d93db1b4fd7bfce436067e25287) by [Abu Saif](https://sketchfab.com/abuhossain844), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See the supplied 2026_formula_1_car/license.txt and glTF metadata. Keep attribution with the model and renders. The footer and both compressed GLBs carry credit. The Cadillac was evaluated only. Both original downloads are excluded from Git and Vercel.

The supplied body and aero surfaces were simplified, rescaled and repainted with a bisected red stripe and solid materials. Original v02 wheels and steering were adapted to a 3.03 m wheelbase. The two [desktop](../assets-source/pit-wall-v03-desktop.blend) and [phone](../assets-source/pit-wall-v03-phone.blend) scenes are self-contained. Review the [desktop](../public/frame.webp) and [phone](../public/phone.webp) posters.

| Tier | Triangles | GLB bytes | Poster bytes | Meshes |
| --- | ---: | ---: | ---: | ---: |
| Desktop | 44,982 | 836,488 | 56,358 | 20 |
| Phone | 22,068 | 503,160 | 26,304 | 20 |

## Current v04 high-detail hybrid

Same source, credit and paint as v03. The user requested 60–80k triangles on desktop and about 40k on phones. Blender retains more original surface detail. Before Meshopt packing, normals are rounded to 1/4096 increments. Vertex positions are unchanged by compression.

| Tier | Triangles | GLB bytes | Poster bytes | Meshes |
| --- | ---: | ---: | ---: | ---: |
| Desktop | 69,512 | 1,013,448 | 127,298 | 20 |
| Phone | 39,291 | 670,552 | 55,716 | 20 |

To regenerate the editable scenes from the supplied local glTF and v02 files, run the following first. Skip this step when exporting the existing v04 scenes.

```sh
blender -b --factory-startup --python-exit-code 1 --python assets-source/adapt-car.py -- desktop
blender -b --factory-startup --python-exit-code 1 --python assets-source/adapt-car.py -- phone
```

From the root with npm dependencies installed and Blender 5.3 on PATH, rebuild the current v04 assets with these commands.

```sh
blender -b --factory-startup --python-exit-code 1 --python scripts/export-car.py
node scripts/compress-car.mjs
npm run check:car
blender -b --factory-startup --python-exit-code 1 --python scripts/posters.py
bash scripts/social-card.sh
npm run snapshot
npm run typecheck
npm run build
npm test
```

## Stage 04 typography

The body font stack prefers Atkinson Hyperlegible when installed and includes the unmodified Atkinson Hyperlegible Next Latin variable WOFF2 (34,024 bytes, upright weights 400–700) from an existing local OpenClaw distribution. Copyright 2020–2024 The Atkinson Hyperlegible Next Project Authors. The [project](https://github.com/googlefonts/atkinson-hyperlegible-next) supplies the face under the [SIL Open Font License 1.1](../public/fonts/atkinson-hyperlegible-next-OFL.txt), shipped alongside it. The display stack requests Saira and falls back to Arial or sans-serif. A licensed Saira file remains outstanding.
