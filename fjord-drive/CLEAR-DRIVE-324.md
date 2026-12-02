# CLEAR DRIVE 324

Reported production RC1G screenshot: generic Kvist-Kari NPC job routed directly to BIR (empty trailer); idle sorting challenge conflicted with active NPC job; center HUD stacked route, mission and unused sorting panel.

Changes: distinct `kvist-garden` side job uses real Load Master garden and BIR delivery ledger, 2 steps, no campaign unlock or stars. Visible dialogue action and explicit introductory route. Existing story:kvist preserved. Session saves via stable job ID. Idle sorting hidden during unrelated jobs. Compact navigation shows active task, BIR station priority. While moving hide non-actionable panels, preserve critical/maneuver warnings and active chase/fire controls. Stopped delivery controls preserved. Side job cancel available from active job panel when at actionable point; verify accessible cancel in actual browser. Pure regression and real UI dialogue/navigation tests added. No release until test results reviewed. Radio branch untouched.

324B: active mission details/resume/cancel are available in the existing mission board (stop first), even when transit overlay is hidden. Browser test uses the visible controls, not a hidden cancel button.
