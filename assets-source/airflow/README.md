# Slipstream

Treat each trace as a pencil line in the margin of a test report. Give the lines a common direction and a few small differences in spacing. A single seed should reproduce the drawing down to its last stroke.

The silhouette should be legible even when the car is hidden. Pack the traces tighter above the wedge, lift them around the cockpit and let the outermost strands part at the tyres. Tune the curvature at those transitions before adding detail.

Farther downstream, let the field gradually lose its symmetry. A slow, small drift is enough to suggest the wake. Keep a clear interval around the top of the drawing so there is room for the name.

Light travels along the established strokes. A reader looking away and back should find the same composition. The last refinement is subtraction, keeping only the lines that make the air easier to follow.

## Density review

Compare [96 traces](sparse.png) with [432 traces](dense.png) at seed 2718. These are offline projections over the Blender poster, with approximate depth occlusion. The denser field hides the cockpit opening and crosses too many spokes. The first 96 traces keep both legible. Phone projections led to the same choice at 32 versus 128.

The local study viewer at `.preview/study.html` uses p5.js from a CDN for a side elevation with seed and trace controls. Its script was syntax checked offline. The comparison images use the same seeded path generator in [field.ts](../../src/field.ts). The portfolio draws a single batch with depth testing, edge taper and moving highlights. The paths are decorative.
