# First playthrough release gate

Candidate baseline: a69387dd2027a289f849d2a8f1949e083c682c49

- [x] Previous checkpoint 11: all 7 test jobs passed (runs 46758082014, 46758067472).
- [x] Checkpoint 12 geometry, steering, parking, campaign and unit regression passed.
- [ ] Exact release candidate: all workflows green, including FIRST PLAYTHROUGH AUDIT JSON (20 chapters, 60 stars, all actual routes, resume, handbook).
- [ ] Physical Android/Samsung: start, attach, drive, rotate, stop, BIR portal, delivery, resume, final scene; check FPS and touch.
- [ ] Review screenshots of actual HUD, companion pose and final handbook.
- [ ] Explicit publication approval.

Scope: game candidate for first user-driven playthrough, not proof of continuous actual driving of every chapter. Arrival and academy fixtures do not constitute a driven campaign. No production modifications.

## RC1 test fixture correction
Reverse arrival now positions the trailer reference on the goal, not the car reference; the ordinary ready() rule remains unchanged. New Node preflight uses canonical road geometry and actual campaign target definitions, then existing rendered-world audit runs separately. Required 74 steps, 81 restores (including seven delivered items), 60 stars, no missing routes. Results pending.

## RC1C perfection pass
RC1B test failed at `Group garden`. The already-passing pilot fixture attempts optional group restraint and validates the completed load through the same real approval function. Campaign audit now uses that identical rule: approval and all cargo/ledger/route assertions remain mandatory. HUD compact landscape polish and extra primary-control collision assertions added. Build label is visible as RC1C. Exact new candidate tests pending. Do not merge with a red gate.

## RC1D whole game review
See PERFEKSJONIST-316.md for scope and concrete fixes. Standalone Plug & Pray and Load Master PR QA are now required in addition to 7 existing jobs. Ledger write fails closed; destructive city reset and cancellation confirm. Physical device and exact candidate results remain open. No publish.

## RC1E drive feel
RC1D verified green: 46762527005 Plug & Pray; 46762527185 WELTBAU (all 3); 46762527179 standalone Load Master; 46762519816 Fjord Drive (all 4). Actual rendered-world audit: 20 chapters, 74 steps, 101 routes, 39412 m, 81 restores, 7 items, 21 story tasks, 60 stars, handbook true, missingRoutes []. Synthetic arrival and approved fixtures, not a continuous driven journey. RC1E changes ordinary forward chase framing and stylized EV sound only. Existing precision geometry and physics untouched. New composition and sound assertions in existing road-feel suite. Exact RC1E QA and physical device review pending; RC1D remains known green fallback. No publish.

## RC1F CLEAR DRIVE
RC1E: eight jobs green, geometry suite failed strict equality on negative zero from chaseComposition. Normalized numerical zero without weakening test. RC1F adds actual accepted city-displacement odometer (persistent) and session trip, excludes teleports/academy, saves on pagehide and visibility; HUD readouts, compact conversation with only latest reply by default and history toggle, current camera selection and outside dismissal. Actual browser assertions for odometer, dialogue history and three dialogue sizes, original eight driving layouts retained. Physical mobile trial and exact SHA results pending. No deployment.

## RC1G CONVERSATION
RC1F eight jobs green; actual driving HUD test failed steer/hud overlap at 844x390 (7 px). Short-landscape wheel cap extended to 440 px; exact browser matrix retained. Reworked 29 primary character opening exchanges and three Berit first-topic branches; alternate responses, explicit continuation, optional topic picker, context-specific follow and story-gated Rolf replies. All 87 original topics and 261 branch identities preserved. Added existing all-profile regression to candidate workflow and new alternate/context gates. New exact SHA QA pending. No publish.
