# GTanjA 6 — samla utviklingsløp / VERIFY 25

## Autoritativt arbeidsgrunnlag
- Active working branch: `development/gesamtwerk-save-guard-01`. All new game work goes here until an explicit release decision.
- Base: `main` at `3033b9d7f5dbf720d0d69e2e7214fc83a33ddf08`. Keep current FAHRWERK, SIGHTLINE, TITELWERK and later main improvements. Before any future integration, compare against current main and reconcile selectively.
- Historical PR25: `integration/gesamtwerk-01` at `0e37ecf39a3e40842c7d511c5f7196ea822ee87b`. Read-only reference; no wholesale merge or replacement.
- Active game runtime: `gesamtwerk/`. Do not develop a third runtime or mirror edits into `preview-ow3/`. The existing `fjord-drive/` production path is protected; no canonical entry change or deployment.
- Local candidate entry: `gesamtwerk-test.html`; optional explicit legacy import: `gesamtwerk-start.html`. Serve the branch through a local HTTP server. Production Pages does not host this branch.

## Evidence, 16 December 2026
[CI run 49844312613](https://github.com/tibraxTIMB/GtanjA/actions/runs/49844312613), commit 43cc3b1cd4478a49e47a3cf965ad15fa00aac6fe:
- Model: pass (syntax, seven save-guard checks, seven FAHRWERK 02 checks, session, sightline and FAHRWERK 01 regressions).
- Browser: portrait and landscape dialogue passes; visual-performance suite pass (software renderer, not physical FPS acceptance).
- Campaign: fail at Rolf outro at 693×320; all 20 chapter completion flags recorded in staged harness, but completion actions extended below viewport. CSS correction e0d496a + cache revision c7804c7 require new CI. Do not mark campaign green until verified.

## Single backlog
| ID | Work | State |
|---|---|---|
| GW26 | Forward dry-surface grip, tow load, reverse/winter exclusions | Implemented; model pass at 43cc3b1; physical acceptance pending |
| GW27 | Thumb control, progressive throttle, preserve chosen preferences | Implemented; model pass; actual touch/control acceptance pending |
| GW28 | Explicit legacy import, schema checks, rollback | Model pass; complete compatibility and browser import pending |
| GW29 | Separate existing preferences and progress | Model pass; verify actual key inventory |
| GW30 | Selective PR25 test reconciliation: controller loss, radio, cache, roadflow, save compatibility | Pending; branch gate exists |
| GW31 | Race pace, continuous campaign, side activities, navigation | Staged campaign blocked at final layout; physical and continuous tests pending |
| GW32 | Graphics and UI hierarchy; short-landscape completion panel | CSS correction committed; re-run gate required |
| GW33 | Physical acceptance: phone portrait/landscape, PC, gamepad, full sessions | Pending |

## Release gate
Run branch-only QA, do not weaken assertions to get green. Reconcile main and all relevant PR25 features by file and behavior, not by copying an old runtime. No merge, deployment, publication, automatic overwrite, branch deletion, or main edits without explicit authorization. No claim of a measured 65% quality increase without a reproducible baseline. Record exact commit, CI run and remaining physical acceptance gaps before any release.

## Production sweep 01–08 — 16 December 2026
Confirmed green baseline: [run 49848464216](https://github.com/tibraxTIMB/GtanjA/actions/runs/49848464216), commit 39606a0446c5e614402919ab78e33af50eebde51, all five jobs passed (including the corrected campaign finale). This is staged browser acceptance, not physical play.
- FAHRWERK: fix distance accounting for 30 Hz arcade movement; keep jump and non-city filters.
- SPIELWERK: preserve the green 20-chapter staged campaign. Continuous driving and race feel remain open.
- SIGHTLINE: preserve fixed image quality and verified finale layout. Physical FPS not measured.
- STEUERWERK/TITELWERK: restore PR25 controller disconnect/reconnect, keyboard fallback and six-viewport title tests targeting gesamtwerk.
- KLANGWERK: invalidate obsolete pending play requests on station/track changes; regression for delayed rejection added.
- WELTBAU: restore exact-coordinate bounded cache regression, including invalid coordinates. No geometry simplification.
- FEINSCHLIFF: refresh runtime cache revisions; keep one branch and one active runtime.
- GOLD MASTER: expand CI to seven jobs (model + six browser suites), including controller/title. Latest expanded gate must pass before any release review. Physical PC, mobile, controller and actual audio testing remain required.
No measured 65% increase or completed physical acceptance is claimed. No publication or main changes.
