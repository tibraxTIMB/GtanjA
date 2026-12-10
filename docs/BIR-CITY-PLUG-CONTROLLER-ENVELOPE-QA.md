# Canonical Plug & Pray controller replay with real alignment tolerance

Runtime under both browser replays: `23dfa2551a78d21135e53a45c9fae1e41891a4df`. This branch changes only the test harness and evidence.

Chromium 143.0.7499.0, 840×480, software rendering. Ordinary `/` → Tanja Academy → Plug & Pray → Free workshop. The input is one mocked standard Xbox controller, not a physical device. No save/pose/mission state writes, mouse or keyboard. The standard Gamepad API reports are the only synthetic input. Stage witnesses are read-only diagnostics. Reproduce with the pinned dependencies described in the baseline QA doc and:

```sh
GTANJA_HITCH_FULL=1 GTANJA_HITCH_STAGE_WAIT=210000 CHROMIUM_PATH=/path/to/chromium timeout 1000 node tests/bir-city-canonical-hitch-pad.mjs
```

```text
Approach {"stage":"wire","x":0,"z":-110,"time":41,"h":448,"lift":false,"plug":-68}
Wire {"stage":"align","x":0,"z":-110,"time":62,"h":448,"lift":false,"plug":-68}
Raise above envelope {"stage":"align","x":0,"z":-110,"time":93,"h":483.3333333333333,"lift":false,"plug":-68}
Acceptable XY tolerance {"stage":"align","x":0,"z":-14,"time":208,"h":483.3333333333333,"lift":false,"plug":-68}
Seat {"stage":"lift","x":0,"z":0,"time":248,"h":430,"lift":false,"plug":-68}
Lift {"stage":"retract","x":0,"z":0,"time":253,"h":430,"lift":true,"plug":-68}
Retract {"stage":"jack","x":0,"z":0,"time":279,"h":430,"lift":true,"plug":-68}
Open clamp {"stage":"jack","x":0,"z":0,"time":288,"h":430,"lift":true,"plug":-68}
```

The cloud computer restarted during the following wheel phase, not because a test assertion failed. Retained output verifies accepted alignment (14 mm, not exact zero), real latch, lift, retract and opening the clamp. The continuous free-workshop replay did **not** verify connector lock, lamps, finish or return. No hardware test or deploy.

Separate optional built-in scenario, selected through the workshop's normal controller menu: `GTANJA_HITCH_ELECTRICAL=1`. It exercises Blinklysmysteriet, observation/repair, approval and city return. It cannot turn partial free-workshop evidence into a continuous finish. Results are recorded independently.

## Independent electrical scenario: PASS

An independent Chromium 143.0.7499.0 run on the exact same runtime finished with exit code 0. It started from ordinary `/` and chose the real built-in Blinklysmysteriet level with the simulated Xbox controller alone, with no app-state writes. The game intentionally starts this level with the mechanical stage already completed, so this is not one continuous free coupling across the computer reset. After the repair, all four circuits and the approved result were verified, and the controller returned to the same city location/home state, unpaused.

```text
Selected the built-in Blinklysmysteriet with the controller
Lid {"stage":"plug","x":0,"z":0,"time":21,"h":430,"lift":true,"plug":-68}
Orient {"stage":"plug","x":0,"z":0,"time":52,"h":430,"lift":true,"plug":0}
Insert {"stage":"plug","x":0,"z":0,"time":74,"h":430,"lift":true,"plug":0}
Lock {"stage":"lights","x":0,"z":0,"time":121,"h":430,"lift":true,"plug":90}
Observed and repaired faulty right indicator
Verified circuit: Venstre blink
Verified circuit: Høgre blink
Verified circuit: Køyrelys
Verified circuit: Bremselys
Coupling approved and city unchanged
PASS Canonical Plug & Pray controller electrical scenario
```

Both traces together cover those stages separately. No physical controller, every workshop variant, or release claim.
