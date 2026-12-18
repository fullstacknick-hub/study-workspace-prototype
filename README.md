# Study app: plan and web prototype

A bilingual (English and Chinese) study app for university students. This repository holds the planning documents and a clickable web prototype that serves as the M0 flow specification for the Android app.

## Contents

- `docs/EXECUTION_PLAN.md`: the execution plan, with answers to the design questions, the study loop, layout by screen size, build order and open decisions.
- `docs/research/`: eight research reports (aesthetic, evidence checks, avoiding the AI look, learning science, product loop, open source, tech stack, layout).
- `docs/source/`: the original aesthetic plan and functional specification.
- `prototype/`: a zero-build HTML, CSS and JS prototype of the app inside a simulated phone or tablet frame.

## Running the prototype

The prototype is static, but browsers block local scripts on `file://`, so serve the folder over HTTP. Any static server works, for example:

```
jwebserver -b 127.0.0.1 -p 5173 -d prototype
```

(`jwebserver` ships with JDK 18+, including Android Studio's bundled JBR.) Then open http://127.0.0.1:5173/.

The bar at the top switches the device (phone, tablet portrait, tablet landscape, window), Variant A (Material 3) or B (Material 3 Expressive), light or dark, the motion setting (full, reduced, or follow the system), the wallpaper color, and a student test panel.

## Motion

`prototype/js/motion.js` is a small WAAPI motion engine. Each render is diffed: new keyed elements enter, changed values pulse, leaving overlays exit as inert ghosts, shared elements morph (FLIP), and route changes use shared-axis or fade-through transitions. Durations and easings come from the Material 3 motion tokens in `prototype/css/motion.css`. Reduced motion turns every enter and exit into a short fade.
