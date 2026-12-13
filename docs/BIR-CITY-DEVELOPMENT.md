# GTanjA 6 – BIR CITY – The Bos Wars: authoritative development

As of 8 December 2026, `bir-city-development` is the active integration branch. One finished game, no Christmas Edition or seasonal deadline. Historical branches, preview snapshots and test evidence are archives, not release candidates; do not remove them or move their refs.

- Preserved checkpoint: `2af5ecf8963420d077203f57a974d921fc99d4e1`.
- QA01 source `01d99ee3213aebb0b2a868f6624fd2636d268c3f`: faster BTau practice, clearer Plug & Pray crank/lock check, and driving sightlines.
- QA02 source `9c7925e8a643341c3178a21e97a71a55f67d6d53`: contains QA01 in its ancestry and adds simple mobile steering, optional rotary steering and neutral input normalization. The baseline uses these source commits, not the copies published under the preview directory. No asset or game source was changed by this handoff.
- Current development entry: `preview-ow3/weltbau.html`. Do not advance `main`, Pages, releases or tags without the owner's distinct approval. Do not choose a different project checkout, deployment or credentials.

## Acceptance before release

1. First run on mobile and PC: clear default to free drive, optional campaign, visible road while driving, obvious mission parking and completion, predictable touch/keyboard input and recovery. Reopen without losing progress.
2. Complete the full campaign in one clean state and separate natural road travel from placed checkpoints. The older evidence documents coverage, but natural Camilla storm return and Elgopaten reconciliation/passenger ride are open. Reproduce and repair these before claiming full campaign completion.
3. BTau, Plug & Pray and Load Master: actual player flows including stop/reverse/coast, deliberate secure-coupling confirmation and cargo handling/exit. Check actual safe zones, contrast, sound and performance. No additions outside the existing game scope.
4. TV/controller-only: no keyboard dependency from start through mission and Load Master, explicit safe pause on active-controller disconnect, sane reconnect and physical owner testing on intended devices. Browser-injected pad results are separate.
5. Run source/model checks and real browser regressions before staging. Clearly label PC/browser emulation, simulated gamepad and actual device evidence. Report specific unchecked cases instead of a percentage or claim of completion.

Use zero-budget tooling, short reversible branches, narrowly scoped fixes and separate GTanjA documentation/test environments. Copy no TinyWerk or GarasjeGym assets, configuration, data or source. Completion and publication require documented acceptance and owner approval.

## Initial regression evidence · 8 December 2026

A separate clean QA02 checkout at `9c7925e8a643341c3178a21e97a71a55f67d6d53` ran the full existing physical-qa.yml model command block locally on Node 24.22.3 (the workflow specifies Node 22). Five syntax checks passed. All seven suites passed: touch-drive-td1-test, btau-speed-test-205, physical-lock-test, hitch-jack-test-14, hitch-mechanics-test-14, hitch-release-test-14 and quality-pass-q41-test. This tests mobile steering logic, BTau speed and precision, simulated lock constraints and Plug & Pray mechanics, not device interaction or on-screen appearance. The gameplay tree is unchanged from that tested source.

No browser result: the existing Chromium launcher pointed to a missing binary and Playwright had no installed browser. No extra tools or paid CI were used. Physical mobile/PC/TV checks, visual sightline validation, and natural campaign completion remain open. First browser run when available: cold start, portrait and wide mobile steering with clear sightlines, and early campaign in a fresh save.
