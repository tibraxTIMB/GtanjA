# Perfeksjonist — heile spelet, RC1D
Dato: 2026-12-01. Source review baseline cfcaad6c9fae41b0c54d81e3316f55ca23c199f2. Candidate-only. This is a real source/test coverage review, not visual signoff of every asset or a complete driven playthrough.

| Element | Existing evidence / inspection | Exact-candidate acceptance |
|---|---|---|
| Entry, title, original Tanja identity, CDN | root redirects to weltbau menu; PlayCanvas fallback and original-logo tests; title hero actual model | cold boot, failed CDN, continue, fullscreen; no stale build label |
| SafeHouse and quick coupling | quick-coupling, hitch-guide, actual living-browser manual and quick UI | no moved trailer, valid wire/plug/jack, safe return |
| Standalone Plug & Pray | hitch-ui-18 and four missions free/electric/park/boss; 9 logic tests; five viewport browser matrix | standalone QA now triggered on PR |
| Car, trailer, road and terrain | drive-21, road geometry and physics tests, 60000 randomized parking steps on prior build | world, arcade, ammo and excellence jobs; device feel remains manual |
| Controls and cockpit | pedal safety, optical mirror tests, auto gear, pointer cancellation, precision | touch, release, manual/auto, mirrored controls, no HUD collisions |
| Cameras, lights, audio | road-feel and actual living browser camera test; audio source only | check tunnel/night, volume, perceived transitions on device |
| City, scenery, traffic, rivals, wildlife | town-world, traffic stress, parking, culture and folk life regressions | actual routes, signs and visible asset polish; not every screenshot manually inspected |
| Navigation | canonical graph, directions, route matrix, map interaction | all 74 steps / route transitions; BIR local map and exit |
| Academy/BTAU | eleven stages, exam interlock, reference plan, replay, diploma PDF | actual optical and camera QA; physical precision experience |
| Load Master / all six arcade modes | load-ui-22, 200 cargo models, old regression + current minigame/pose tests, standalone browser | standalone QA now triggered on PR; approved real profiles for two integrated missions |
| BIR entry/exit, cashier, sort | gate state, optional fee, 11 station map, one-touch item ledger and reload, 75/123 kg pilots | actual HUD port fixtures, partial loads remain game-only; 25 km/h vs old 15 plan unresolved |
| NPCs and conversations | 19 named humans, 181 background, 29 dialogue profiles in existing dialogue test, rival and branch tests | actual NPC encounter and revisit; authored dialogue review is not voice performance approval |
| All story chapters and side jobs | campaign reducers, location jobs, actual graph preflight, per-step resume | 20 chapters, 74 steps, 81 restores, 7 cargo objects, 60 stars; synthetic arrivals |
| Elgopaten | actual attached single model, friend-gated invitation, portrait and story task | existing companion fixture; seated pose appearance and actual earned friendship on device |
| Spa and ending | Benzen task, six articles and star unlock | final UI visible at completion and revisit; no spa simulator falsely promised |
| Save, restore, reset, failure recovery | session reducer and real browser reload; discovered silent ledger drop and destructive reset | fail closed when ledger cannot serialize, previous save retained; confirmation only for destructive actions |
| Mobile/responsiveness | eight driving viewports, five standalone hitch viewports, standalone load browser | physical Samsung and visual review outstanding; no inferred hardware FPS |
| Release scope | separate GTanjA repo and draft PR #6 | exact SHA all workflows, no automatic merge or publish |

## Concrete changes
- Invalid BIR ledger snapshot is rejected before localStorage overwrite. Valid previous snapshot is kept. Regression tests token mismatch and non-overwrite.
- Active-job reset and cancel require an explicit confirmation. Normal free-drive reset remains direct. Failed/invalid hitch or load request does not eject Elgopaten.
- Both standalone minigame workflows now run on pull request changes to fjord-drive; no production deployment. Actual candidate proof requires their results, not historical standalone passes.
- Browser checks destructive reset using local-only fixture, no public game progression bypass.
- Remaining critical acceptance: exact workflows, actual device trial, screenshots; no wholesale rewriting of 130-item backlog. Keep RC gate closed on red.
