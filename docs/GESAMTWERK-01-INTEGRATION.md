# GTanjA 6 – BIR CITY · GESAMTWERK 01
Status: integration baseline, not a complete or released build. 2026-12-13.
## Ground truth
- Production source before Roadflow: 720cea7571fb6c360d40055197f85a6d797b16b2 (PR #23).
- Tested Roadflow baseline: fad9cf3e26e1bf5ff43a4e547cb009a587d5c5ca (PR #24). Push workflows 49089502908 and 49089502869 succeeded. These are automated results, not physical playtesting.
- Canonical entry remains index.html → fjord-drive/weltbau.html?entry=menu. No Christmas release or preview substitution.
- Do not rewrite main or remove historical refs. Do not overwrite current files with older full-directory copies.
## Integration inventory
| Source | Work to reconcile (not necessarily missing in its entirety) |
| --- | --- |
| main / PR 23 | Preserve 20 chapter IDs, actual campaign progress, canonical recovery, controller entry, Academy, hitch and load flow |
| ROADFLOW 01 / PR 24 | Preserve continuous pavement union, height blending, bridges, free-drive boost, adaptive graphics and regression |
| preview-ow3 on baseline | Port only missing or better implementations: player-first HUD, world-play, gameplay revival, arcade flow, living world, seamless play, TanjaPhone, radio, startup, mission clear/flow, quality/recovery, GTA-style pad and touch controls |
| mission-engine-2 / PR 22 | Reconcile OW01–12: mission registry, phone, trailer racing, living world, relationships, Kjeft, economy, SafeHouse, career, grand jobs, presentation, release gates |
| clear-drive-missions-324 / PR 21 | Sightline/HUD and Kvist-Kari; reconcile with current campaign ID and cargo logic |
| radio-tanja-studio-320 / PR 20 | Reconcile radio runtime and studio; keep offline/local-only and zero cost; optional authoring tools separate from player runtime |
| weltbau-navigator / PR 3 | Evaluate routing and junction anticipation, retain existing route and map semantics |
| bir-city/night-btau-sightlines | Verify visible rig, portrait/landscape sightline |
| bir-city/night-hitch-landscape-20261210 | Reconcile landscape crank, confirmation and controller |
| bir-city/night-load-mobile-20261210 | Reconcile mobile cargo and timer |
| bir-city/qa-short-controller-route-20261210 | Reconcile controller/loading fixes and browser coverage |
## Implementation order
1. Inventory each feature against canonical runtime, mark present/equivalent, missing, conflicting, superseded or intentionally archive. Record exact source and target. Inspect older branches and tags for distinct features; commit counts are not feature counts. Do not reintroduce known bugs.
2. Keep canonical route, campaign, storage and recovery as contracts. Consolidate road geometry, driving dynamics and performance first; use measured browser comparisons, not only model tests.
3. Integrate shared UI, navigation, phone, mission registry, world play and optional activities in small verified commits. Preserve original mission IDs, save compatibility, cargo, rewards and route state.
4. Reconcile radio, racing, economy, career, relationships, safehouse, optional features and all Academy subgames. One entry, one authoritative runtime, no duplicated player menus or campaign state.
5. Test the actual canonical entry; retain preview/history for rollback/evidence only. Document every missing/intentional exclusion and why.
## Release gate
- Syntax/import checks, unit/model suites and all relevant CI green against exact release SHA.
- Real browser: cold start and existing save; PC keyboard, mobile portrait/landscape; no UI covering driving; simulated controller clearly labeled; physical phone/TV/controller separately evidenced by actual devices.
- Compare measured road continuity, acceleration, reverse distance, route quality, frame rate and frame-time against baseline and OW3; no regressions or frame-dependent motion. Free-drive pace should not change precision, Academy or mission scoring unless explicitly validated.
- Campaign 20/20 from fresh persistent save with ordinary controls, honest disclosure of any checkpoint/test placement; no lost cargo, duplicated reward or broken unlocks. Preserve earlier evidence but do not substitute it for testing the integrated build.
- Verify hitch, BTAU, Load Master, radio/phone, navigation, races and optional activities, pause/reload/return/recovery, disconnect and reconnect.
- Explicit build ID and SHA in UI; compare actual deployed entry and its loaded assets to intended SHA. Keep rollback ref; never claim live without verification.
- Production publication only after release gate; no seasonal forks, new costs or cross-project dependencies.

## 2026-12-13 candidate assembly
- Staged a test-only entry at gesamtwerk-test.html using the richer OW3 runtime, retaining the old production index and the tested ROADFLOW branch for comparison. The candidate uses existing preview storage; production-save migration remains unverified and is not performed automatically.
- Ported guarded street recovery, stricter Academy stop threshold, controller-disconnect pause and embedded hitch controller dispatch from canonical BIR CITY into OW3. Reused OW3 road/flow/phone/racing/world/career modules. They are present, not individually certified.
- Imported Radio Tanja 320 authoring studio and local sketch/import UI, linked from TanjaPhone. The studio and existing in-game radio still have different playlists/storage; full integration is outstanding. No change to lyrics.
- Added candidate-specific model and browser controller gates, plus an opt-in candidate campaign UI run without Christmas release scope. Campaign harness stages inter-site positions, not a full naturally driven run.
- Remaining: branch-by-branch detailed reconciliation of mobile/landscape/load/night changes, OW3 vs canonical campaign and controller behavior, navigation and side jobs, actual physics/FPS comparison, full natural campaign, physical devices, unified audio playback, canonical entry promotion and deployment verification.

- Reconciled the specific outstanding short-controller-route branch practice timer wording, 44px mobile Load Master touch controls, stationary BTAU portrait layout and Plug & Pray touch targets without overwriting the newer parked-NPC dialogue layout. Browser acceptance remains outstanding.

- Extended acceptance checks to build the actual candidate road mesh, compare 20 ordered campaign IDs, model the free-drive and reverse pace, and execute candidate mission/control modules. Browser controller and staged campaign run independently so one failure does not conceal the other.

- GESAMTWERK now uses a distinct test save namespace across the game, Load Master and Plug & Pray. Optional explicit production-save copy at gesamtwerk-start.html refuses to overwrite existing test progress and excludes temporary load drafts. Data-copy behavior is tested; full semantic compatibility of real legacy saves remains to be demonstrated.

- Connected the existing in-game radio playlist to rights-confirmed local audio imports from Radio Tanja Studio. Existing recorded tracks and theme slots remain. Imported genres map to the six existing game channels; locally stored tracks refresh on game focus. Studio editing and game playback still have separate UI, and physical audio playback is unverified.

- Added candidate-specific independent real browser gates for touch/rotation, full hitch coupling, BTAU landscape and controller-operated Load Master, and software-WebGL frame/distance comparison with canonical ROADFLOW. These are automated desktop/emulated inputs, not physical phone/TV evidence. No final promotion until test results are reviewed.

- GW12 run 7: model, hitch, mobile, controller and staged campaign passed; Academy timed out on the hidden legacy rotary-centre button, Load Master timed out while polling a second controller. Software-WebGL benchmark 5.98 vs 4.53 FPS, 11.08 vs 6.81 m in ~3.5s (home departure, not free-road speed). Changes: test currently visible steering controls, stop parent-world rendering and updates while embedded Load Master is open, retain ownership of active embedded controller, faster emergency quality reduction and smaller low-quality decorative LOD radius, throttle minimap updates. No road geometry removed. Retest required; do not interpret software-renderer FPS as device FPS.

- Restored the missing distinct Kvist-Kari side job from CLEAR DRIVE 324 without replacing OW3 activity definitions. It routes to Hagesenteret, requires garden Load Master, and uses the existing BIR delivery ledger. Added active-job resume/cancel in the board. Model test added; actual side-job browser playthrough still needed.

- Run 8 Academy layout passed at five viewport sizes, but the test applied brakes too late at practice work speed (0.614 m overshoot, tolerance 0.45 m). Corrected braking trigger to account for actual speed and unchanged brake rate, without loosening parking acceptance. Load Master disconnected-pad pause was missing the canonical includePractice option; restored this exact behavior. Both require full retest.

- Run 10: Academy straight reverse and five landscape sizes passed with unchanged tolerance. Workshop achieved controller disconnect protection, reconnect and all four placements plus securing, then failed because the OW3 result card intentionally pauses before city return. Test now validates this card and dismisses it with controller before asserting an unpaused city. Campaign run 10 reached completed chapter 3 but timed out in a 7-second animation-frame-dependent harness wait; use interval polling and 30-second timeout, without changing success conditions. Retest required.

- Added distance-based render culling for distant non-road static mesh tiles at reduced quality, with hysteresis. Roads, road markings, terrain and water are excluded from this culling, and collision/mission geometry is unchanged. Reduced camera far plane only in lower quality modes. No performance improvement is claimed until comparative tests complete.

- Run 12: model, Academy, hitch, controller, mobile and Load Master passed. Campaign pending at inspection. Software rendering remained slower than baseline (3.98 vs 5.70 FPS). Added bounded exact-coordinate caching of immutable height/pavement queries, reduced repeated minimap path drawing without changing path order, and replaced the home-departure benchmark with a straight-road QA placement followed by normal keyboard driving for six seconds. This measures actual road flow; it is not directly comparable to earlier home benchmark. All geometry/physics tolerances preserved; retest required.

- Run 12 completed 7/7; run 13 completed all six browser jobs including 20 campaign chapters; exact-cache model test had a floating-point expectation mismatch (4.0009999999999994 vs 4.001), now compares against the same unrounded function. Free-road software-WebGL benchmark remained slow (1.66 vs 1.00 FPS, 15.53 vs 9.19 m). Removed unused per-substep cruise calculation when cruise is disabled, cached exact shoreline queries, disabled context multisampling to reduce rendering workload, and added strictly bounded forward arcade time recovery only for unloaded free driving with active accelerator. Reverse, precision, jobs, races and BIR retain existing budgets. Multisampling change may reduce edge smoothness; measured improvement remains unverified.

- TITELWERK: front page redesigned around the actual live Tanja model, warm contextual greeting visible in portrait, large context-aware play/resume action, paired mission/academy destinations, smaller direct-practice and manual-connection shortcuts, utility footer. Preserved existing action IDs and game functions. Escape/back does not start play from the main title; focus trap added for keyboard. Added responsive browser test at six viewport sizes. Visual/device approval pending.

- TITELWERK 02: original 195×78 logo bytes kept unchanged; correct GTanjA 6 – BIR CITY title; actual trailer rendered from rear quarter with two wheels and 0.60 m game wall verified via diagnostics. Warm gold primary and restrained dark panels, responsive compact layouts. Garage links to existing phone garage (no invented upgrades), direct BTAU retained. Actual browser screenshots captured as CI artifact at six viewport sizes; visual review and device testing still required.
