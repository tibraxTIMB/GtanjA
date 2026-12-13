# QA cadence for the Christmas candidate

- Each run executes the current gameplay scenario and the fast model regressions.
- Every third GitHub Actions run, or an explicitly selected full run, also execute all four baseline browser groups: SafeHouse recovery, BTau landscape, staged full-campaign UI, and entry/mission regressions.
- A focused pass is not a full regression pass. Report the lane and only tests actually executed. Set `force_full=1` on the isolated candidate branch and run the full lane before any release-candidate handoff; a failing baseline is a stop signal for that handoff.
- Keep the 180-second delay and the single concurrency group. Changing the test lane does not change the game, publishing, access, or cost settings.
