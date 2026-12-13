# GESAMTWERK WORLD FINAL acceptance evidence

Runtime unchanged from published SIGHTLINE 01. All results use the isolated gesamtwerk runtime on main. This is automated browser coverage, not complete physical driving or visual acceptance.

- Run 49124012472: 37/38 side missions completed; 27/27 dynamic incidents/episodes completed; all six Load Master arcade entry/return scenarios passed; recovery job passed (finite coupled state and tested bridge-rail escape; not proof that every obstacle can be escaped).
- Run 49128337366: all 60 map destinations and all 3,540 directed route pairs reachable; retry after two engine CDN failures, corrupt save recovery, BIR detour routing and campsite turnoff passed; accepted recovery dispatch routes to workshop; Byisen nine-gate ice lap passed. Garden packing test lacked required local-only QA query.
- Run 49128676232: kvist-garden side mission completed both steps. The local-only packing fixture supplied four secured items, payload 123 kg, approved through production Load Master controls; all four delivered through actual BIR delivery controls. Positions staged; no claim of real uninterrupted journey.

Combined: 38/38 eligible static side scenarios and 27/27 dynamic scenarios passed. The suite excludes unsupported race/play variants and elk-sign from the side lifecycle count. Six Load Master arcade launches are not six completed games. Keep these limits explicit.

The full matrix is restored for regression use. No production gameplay code changed by this branch. Physical mobile, controller and PC/TV driving and final production cutover remain separate acceptance tasks.
