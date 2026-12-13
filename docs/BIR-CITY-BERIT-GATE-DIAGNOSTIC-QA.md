# BIR gate: constrained diagnostic, not a continuous return retry

Base `cb1620a06df2b20c81913bc40e6b56a52aea5799`. The previous continuous
loaded return stopped at z=-4.501 m. Its terminal trailer pose and traffic
state were not captured. This test packs and approves the three crates through
the canonical workshop, then before a separate page boot seeds the exact
measured car pose/yaw and an aligned trailer 4.8 m behind it with that real
approved profile. No further pose or progress writes occur. Standard Xbox
simulation feeds actual game controls; obstacle/ground data is read-only.

The fixture initially showed asphalt, +1.168% grade, no nearby obstacle,
zero impact and no gate block. At z=-24.94, two traffic obstacles were near
but had positive observed gaps (closest reported 0.344 m from the trailer).
Slow forward steering alone (no recovery needed) drove 43.99 m through the
gate. At rest the rig was coupled, car z=-48.38, trailer z=-43.59, 1 entry,
zero impact and no gate block. The active BIR delivery panel displayed
Gjenbruksbua, 0/3 delivered, same campaign run and the retained approved cargo.

This passes a constrained gate crossing in Chromium, not the uninterrupted
return and not a physical controller test. The initial time-limit failure
was not reproduced with this trailer pose and traffic state; its cause is
not proved. No unload or campaign completion was attempted. No physics,
saves in production, or deployment changes.

Reproduce with pinned Playwright 1.56.1, Chromium 143 and PlayCanvas 2.8.0:
`CHROMIUM_PATH=<binary> node tests/bir-city-berit-gate-diagnostic-browser.mjs`.
