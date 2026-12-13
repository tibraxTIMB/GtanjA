# Canonical Plug & Pray — full controller replay

Runtime under test: `af9205b93af6ca819c8bd7c85161fb50adffbfe5`. This checkpoint adds test/evidence only; it does not claim completion or change runtime.

Install the pinned browser-test dependencies in an isolated checkout: `npm install --no-save --no-package-lock --ignore-scripts playwright@1.56.1 playcanvas@2.8.0 @sparticuz/chromium@143.0.4`. Then run:

```sh
export CHROMIUM_PATH="$(node -e 'require("@sparticuz/chromium").executablePath().then(console.log)')"
GTANJA_HITCH_FULL=1 timeout 700 node tests/bir-city-canonical-hitch-pad.mjs
```

The first Chromium 143.0.7499.0 software-rendered run at 840×480 used the ordinary / → Academy → Plug & Pray route, free workshop. Standard simulated Xbox input only; no seeded progress, mouse, keyboard or injected game state. Read-only diagnostics checked visible actions and state. Approach reached Wire (z −110, elapsed 40 s), Wire reached Align (h 448, elapsed 60 s). The replay then exceeded a 110-second per-stage wait for the held height-up to reach an alignment target of h≥482. It did not complete. This records a software-rendered throughput bottleneck, not proof that the mode is impossible or that a physical device is too slow.

The exact engine separately reached all mechanical stages with existing per-sample controller increments; a simple model route consumed 807 repeat events before the lights, including 103 height-up and 200 retract events. This is model evidence only. No physical controller and no deployment.
