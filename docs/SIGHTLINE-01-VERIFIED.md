# SIGHTLINE 01 – verified graphics baseline

Published runtime: main e639ac37b26a13bf5c41e41efbcdd7bb57d712cc. Pages deployment 49116396382 succeeded.
Dialog QA 49115609079: both mobile orientations, Per and Kvist-Kari conversations, garden mission introduction, persistence, zero scrolling in tested normal panels.

## Real browser comparison

Actions run 49117848568, Chromium SwiftShader, 693x320 CSS viewport, DPR 2. Fresh browser context per variant; same straight-road fixture. Actual keyboard accelerator input; wall-clock intervals differ. All four variants passed.

| Variant | Seconds | Distance m | Frames/s | Final framebuffer | MSAA samples | Active detail tiles |
|---|---:|---:|---:|---|---:|---:|
| Original | 7.31 | 7.02 | 1.23 | 450x208 | 4 | 10 |
| Sharp | 6.99 | 30.15 | 1.00 | 693x320 | 4 | 63 |
| Fast | 6.01 | 40.38 | 1.66 | 519x240 | 4 | 33 |
| Fine | 6.72 | 21.12 | 1.04 | 1039x480 | 4 | 91 |

Actual PlayCanvas backBuffer.samples was 4 in all cases. The default WebGL framebuffer context antialias=false is intentional in PlayCanvas 2.8.0, not evidence that engine MSAA is absent. Fixed user presets remained unchanged throughout the drive. Road mesh reported 85651 triangles in the candidate.

The software renderer is extremely slow. These results do not establish real hardware FPS, equal simulation fidelity or visual quality on every road. In particular, Sharp rendered slightly fewer frames per second than the original. Keep Sharp as default pending real device feedback; do not claim performance acceptance or silently downgrade quality. No additional runtime changes in this QA branch.

Manual acceptance: test identical routes with Sharp and Fast, including curves, road height transitions, steering/reverse, sustained FPS, and conversation/mission usability. Compare actual display appearance. Preserve save data and original entry. Screenshots attached to the run.
