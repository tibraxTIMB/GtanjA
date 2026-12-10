# Plug & Pray held-crank QA

Runtime: `23dfa2551a78d21135e53a45c9fae1e41891a4df`. No city saves, workbench physics, touch or keyboard motion rules changed.

- `node tests/hitch-pad-hold.test.mjs`: one precise tap; real game engine retract after 6.38 seconds of scripted 145 ms sample timing, whereas ordinary repeat-only motion is still retracting at 15 s; no hold into clamp; neutral required after cancel; delayed frame capped. Host timing is not a physical controller benchmark.
- `node fjord-drive/hitch-mechanics-test-14.mjs`: 24,054 checks; `node fjord-drive/hitch-quality-test-17.mjs`: 4,005 checks.
- Chromium 143.0.7499.0 ordinary entry smoke passed: simulated Xbox controller moves the real embedded workshop; disconnection freezes it; stale held A does not resume; fresh A resumes; Reset and return leave city state unchanged. Separate 390×844 actual touch settings and exit, keyboard movement and hidden pad hint passed.
- The full script from the baseline QA doc advanced without seed or keyboard/mouse from ordinary entry through Approach (elapsed 39 s), Wire (60 s) and height raise (88 s, h 483.3333). The baseline had previously timed out waiting for h≥482 after successful Approach/Wire. The improved runtime then hit the 110-second per-stage wall-clock cap waiting for exact z≥0 while using one-millimetre pad position repeats. It did not verify latch, lights, approval or entire city return from full completion. This does not prove an in-game deadlock. For a later replay, consider a longer per-stage cap and the actual permissible alignment tolerance rather than requiring z=0.

No physical controller or publication.
