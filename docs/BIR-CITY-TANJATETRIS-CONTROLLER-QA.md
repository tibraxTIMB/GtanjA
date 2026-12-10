# Load Master – TanjaTetris with controller only

## Verified on 2026-12-10

- Runtime commit: `0936b39a0454b940b6cfe9f1d0ea8d38108a8b80` (tree `0238ac54d2c5d180adf4923da14b38dd8baf6933`).
- Browser: Chromium 143.0.7499.0 with SwiftShader, 960×540 viewport, Playwright 1.58.2 and the local PlayCanvas 2.8.0 package. Fresh browser context, standard Xbox Gamepad API simulated.
- **PASS, exit 0.** Normal `/` entry → Academy → Load Master → TanjaTetris practice. No seeded save, cargo or position. After opening the game, the harness used only the Gamepad API double: no pointer activation, injected focus or keyboard events.
- Started the actual workshop, disconnected the controller and verified the elapsed time stayed fixed. Reconnecting with A held did not resume it; releasing A and pressing it again resumed.
- Placed all seven pieces without placement assist, secured them as a group, and approved the load. The visible workshop closed through its normal completion handoff. Back in the city, the game was not paused, the rig status was unchanged, and its position matched within 0.25 m.
- **Not verified:** a physical controller/TV, timed mode, every other Load Master exercise, or a campaign playthrough. No runtime files changed in this evidence checkpoint and nothing was deployed.

## Reproduce

With Playwright 1.58.2, PlayCanvas 2.8.0 and Chromium available from the project root, run the test already present in the runtime commit:

```sh
CHROMIUM_PATH=/absolute/path/to/chromium GTANJA_TANJATETRIS=1 timeout 720 node tests/bir-city-canonical-load-pad.mjs
```

`CHROMIUM_PATH` may be omitted when using Playwright's installed Chromium. Omit `GTANJA_TANJATETRIS=1` for the shorter Kulekunst scenario. Allow several minutes on software-rendered Chromium: the earlier 180-second run stopped after two placements, while this longer run reached approval and city return. That difference does not measure device performance.

Observed terminal checkpoints:

```
Reached actual canonical workshop
Started tanjatetris with the controller
Disconnect paused the workshop
Placement 1
Placement 2
Placement 3
Placement 4
Placement 5
Placement 6
Placement 7
Canonical workshop completion, reconnect freeze, unpaused city return
PASS Canonical Load Master
```

Separate canonical-engine model: all seven placements, 152 five-centimetre cursor moves, group rig and valid final load. A reordered 67-grid-move packing sequence was also found in the model, but was not used for the browser pass above.
