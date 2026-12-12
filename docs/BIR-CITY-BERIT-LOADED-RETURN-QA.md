# Berit loaded return (local Chromium evidence)

Base: `f755be38620d6d04692019d096192f5e48fba499`. The prior test's actual
Ombruksbutikken arrival save was restored in a fresh context from the normal
`/` entry. It originally came from a real 710.16 m outbound browser drive
beginning at a disclosed test pose near BIR. This run did not write the rig
pose, quest or cargo after that initial restored save.

The browser packed and approved all three crates with trusted mouse gestures,
group strap and net using the real workshop, then reloaded the same active
BIR return step with the 75 kg load and coupling intact. Simulated standard Xbox
triggers reversed out of the driveway and drove through the real road physics.
Rendering was suspended during the road drive only. The test requested an
actual stop inside the BIR compound, not merely a high odometer.

Result: **arrival assertion failed at the 300 s test limit**; 692.08 m driven,
stopped at x=-379.39/z=-4.50 (34.50 m before the physical gate at z=-39;
52.50 m short of the chosen stop inside the compound). Coupled, speed zero,
0 gate entries. This does not establish a gameplay hardlock: traffic, route
following and the scripted approach were not isolated. No unloading,
facility entry or campaign progression was observed. The synthetic controller
does not count as a physical controller test.

Reproduce with pinned local Playwright 1.56.1, Chromium 143 and PlayCanvas
2.8.0 using `CHROMIUM_PATH=<binary> node tests/bir-city-berit-loaded-return-browser.mjs`.
The script deliberately fails if the stop is not reached. The run had a
temporary read-only save logger awaiting first entry; it emitted nothing and
is not included in this branch. No gameplay source or deployment changes.

Raw terminal road probe:
```json
{"reason":"time-limit","x":-379.3916536678033,"z":-4.5011412643445565,"yaw":-2.806545209965267,"speed":0,"driven":692.0805107021824,"remaining":52.500319628949015,"phase":"drive","progress":682.087141419643,"total":734.5860001552984,"birPhase":"outside","entries":0,"coupled":true,"jump":1.4910987495322123}
```

Next diagnostic: capture the browser's persisted loaded return save on the
public approach, plus read-only samples of terrain/ground slope, nearest
traffic vs static obstacles for both bodies, contact/gate-block flags and
raw/actual steering/pedal/gear. Then stop, inspect clearance, back out and
retry the portal using ordinary controls. No real save was captured at this
run's terminal position; the original shop-arrival snapshot remains embedded.
Do not change physics based on the stopped automation run alone.
