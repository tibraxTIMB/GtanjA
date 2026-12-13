# Hagebonanza delivery QA

Runtime: c3f8e89fb94796cc372dc10ad51996584d0d36ac, unchanged by this QA branch.
Chromium 143, 1280×720, ordinary city entry and synthetic standard gamepad driving, normal unloading buttons. No writes to vehicle pose. Start from the genuine browser save after SafeHouse inspection, reusing the same run and cargo across checkpoints.

- An instrumented diagnostic run stalled 25.36 m from the gate target. Raw throttle was 0.72, but the resolved throttle was 0 and automatic gear was in its normal release-to-reverse interlock. No overlap rejection was recorded there. The separate earlier stop 72.05 m from BIR was not diagnosed by that run.
- The test driver now releases both pedals for 450 ms at the release prompt. On the next replay, it drove 521.58 m from the inspection save, then 29.98 m through the gate. Both car and trailer entered with all four items aboard.
- The first station test used a nonexistent `stationZone` helper. The corrected test uses the same `atStation` predicate as the game. From the saved gate entry, it delivered the two 40 kg sacks to Stein and the 18 kg leaf bag and 25 kg branch bundle to Hageavfall. Completion: 4 correct, 123 kg, no sorting errors, 175 credits, one star.
- A reload preserved Hagebonanza completion and unlocked the next story (Per). The resumed unloading run exited zero; the preceding approach-and-gate run stopped at the test-helper problem above. This is staged coverage from real saves, not one uninterrupted campaign run, nor physical controller testing.
- AutoGear host model and 1,923-step motor tests for each of arcade, coupling and Academy passed. No game runtime or production deployment changed.

Run with Playwright and an installed Chromium:
`CHROMIUM_PATH=/path/to/chromium GTANJA_HAGE_RESUME=/path/to/browser-storage-state.json GTANJA_HAGE_DELIVERY_EVIDENCE=/path/to/existing-output-dir node tests/hage-bir-recovery-diagnostic.mjs`.
Start with an approved browser checkpoint for the same Hagebonanza run. From phase 2 it will try delivery, or resume station testing from a saved gate entry. The harness remaps only the local origin.
