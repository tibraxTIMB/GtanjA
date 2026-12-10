# Controller acceptance: canonical entry vs Open World preview

Local Chromium 143 with Playwright 1.56.1 and PlayCanvas 2.8.0,
tested on integrated candidate `fbbcbdca9ac30949aa8fffbac3a411aab2f9500d`.
Both started in fresh desktop browser contexts at 1280×720.
The test emulates a standard Xbox One Gamepad API device, not physical hardware.

| Entry | A from normal title | RT drive | Gamepad API polls | Keyboard fallback |
| --- | --- | --- | --- | --- |
| `/` → `/fjord-drive/weltbau.html?entry=menu` | Title remained open | 0 m | 0 | Real ArrowUp moved >0.5 m after pointer start |
| `/preview-ow3/weltbau.html?entry=menu` | Closed title, ready rig | 0.542 m | 12 during the sampled flow | None |

Both browser runs finished without uncaught exceptions. The test's PASS on
the canonical path means it reproduced the known gap, **not** that the path
meets controller acceptance. The separate Open World preview polls the
Gamepad API; the canonical active main module has no equivalent integration.
The preview-only GP1 and GP2 model tests also pass, but are not acceptance
evidence for the root entry. This checks startup and forward motion, not
physical gamepads, an entire controller-only session, or campaign progression.

Reproduce from the same code tree with temporary test dependencies:
`npm install --no-save --no-package-lock --ignore-scripts playwright@1.56.1 playcanvas@2.8.0 @sparticuz/chromium@143.0.4`,
resolve Chromium with `node -e 'require("@sparticuz/chromium").executablePath().then(console.log)'`,
and run `CHROMIUM_PATH=<resolved-path> node tests/bir-city-controller-entries-browser.mjs`.
The script serves the tree locally and fulfills pinned PlayCanvas from npm.
No Pages deploy or claim about the currently hosted branch.

Next: reconcile the two runtimes on an isolated branch. Do not change the root
redirect as a shortcut: preserve and test the canonical fixes, existing saves
and open tabs, regular keyboard/mobile startup, pause on active-controller
disconnect, and the full Academy/Load Master return before considering one
canonical entry.

## Canonical controller candidate

The follow-up candidate now shares GTanjA's existing standard-controller input
state machine, adds an adapter to the root runtime and leaves the entrypoint
and save keys unchanged. A/✕ activates the selected menu button, D-pad moves
focus, triggers drive/brake, left stick steers, and Menu/Options pauses. The
controller test above now requires the normal entry **and** comparison preview
to respond, and checks safe active-device loss and a desktop keyboard fallback.
The baseline table above remains historical evidence for the original defect.
Embedded Load Master and Plug & Pray, real console controllers, full TV-only
workflow and full campaign are not certified by this focused fix.
