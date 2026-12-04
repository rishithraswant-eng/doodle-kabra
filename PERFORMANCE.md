# Animation performance

The static Vercel site is served from `dist`.

## Rendering budget

- Cache the dense canopy as one image, retaining the trunk growth and yellow maple details. Tree SVG descendants drop from 2,013 to 36.
- Cache resting leaves on their own canvas. Only moving leaves repaint; dirty tiles update when leaves are picked up, and the sleeping pile repacks when they settle.
- Coalesce pointer movement once per frame. At most 240 leaves move simultaneously on desktop, 160 on compact layouts, or 100 on the lighter profile. The full bed remains visible and conserves its particle population.
- Bound the intro mask to one capsule per sweep and precompute its route. Cap updates at about 60 fps, or 30 fps on the lighter profile.
- Pause decorative animation outside the landing viewport and when the document is hidden. Respect reduced motion and restore the scene after back/forward cache navigation.
- Use the lighter profile for four or fewer CPU threads, reported memory of 4 GB or less, or Save-Data. Sustained expensive frames also reduce the active simulation budget. Hardware hints are optional, so they are not treated as exact benchmarks.
- Replace mascot and decorative PNG downloads with WebP: about 3.2 MB becomes 0.57 MB. Originals remain available in assets.
- Defer the video source until its section is nearby and pause playback offscreen. Keep the normal-speed loop.

## Validation

Run `node performance-check.cjs`. It exercises the actual pile packing function over 200 repeated-throw scenarios at 320, 390, 768, 1265 and 1920 pixel widths in both quality profiles, checking conservation, coverage and bounds. It also checks JavaScript syntax.

Browser checks covered 320x568, 390x844, 768x1024, 1024x768, 1440x900 and 844x390 layouts, with no horizontal overflow. Checked intro completion, light/dark rendering, reduced motion and lighter-profile overrides, drawing with marker, scratch reveal/reset, repeated leaf throws and recovery, video startup and offscreen pause. No JavaScript errors appeared in the final clean QA tab.

Local high-refresh desktop observations: the baseline repeated-throw sample had a 36.4 ms p95 rAF interval; the optimized settled sample was 6.2 ms, with leaf steps around 0.3-1.8 ms. These samples are indicative observations, not a controlled device benchmark or a guarantee for all hardware.

Optional diagnostics: `?perf=1` exposes a hidden `#perf-report` output and frame/particle datasets. `?motion=lite` forces the lighter profile; `?motion=reduce` skips decorative motion. Diagnostics are inactive on normal visits.

Physical iPhone, Android and older computer hardware were not available. Viewport checks and profile overrides do not emulate their CPUs or browser engines; final real-device validation remains necessary.
