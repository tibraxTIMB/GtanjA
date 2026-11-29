# LIGHTNING — Production order FJORD DRIVE 0.2
Status: requirements and staged implementation; not release approval.
Reference: approved Tanja concept sheet and fjord driving concept. Rendered game must be assessed separately from concept imagery.
## Objective
Cars (GameCube) inspired approachable driving, GTA freedom, NFS arcade momentum. Tanja is the hero; ten minutes of free driving should be enjoyable without a mission. No new paid service. Preserve Fjord 0.1 and other projects.
## P0 Hero asset / art
- High-sided, single-axle Brenderup 750XL-style trailer; retain hitch at +2.60 m and axle origin, matching physical engine. Manufacturer dimensions remain provisional.
- TANJA TILHENGER must be legible on both sides and rear in default chase view, not only closeup. High contrast lettering, black keyline, flame/heart motif and checkered accents. No mirrored or upside-down text, no z-fighting. Target 2048x512 side and 1024x512 rear atlas, mipmaps; verify on phone.
- Distinct black wheel arches, steel rims, tyres, rear reflectors, tailgate hinges, drawbar and raised jockey wheel. Independent moving parts, preserve open bed. Add actual brake/reverse light state.
- Tow car should be a coherent crossover silhouette, curved/sloped body and glazed rear, not a stack of cubes. Keep collision envelope and hitch aligned.
## P1 world and presentation
- Fictional Hardanger, no GIS dependence. Curved coast, continuous road, visible shoulder and markings; varied mountain silhouettes and coherent snowy ridges; water, orchard, village, landmarks.
- Use original procedural textures and batched meshes; avoid texture memory and draw-call blowout. Balanced mode default. No decorative object in driving corridor.
- Camera: stable, slightly offset chase with trailer in frame, close inspection view, parking/overhead view. Avoid camera clipping; no abrupt orientation reversal. Horizon should stay readable.
## P2 driving
- Free drive first. Arrows, wheel, stick and optional cruise remain. Reverse assist OFF by default; no steering automation in parking.
- Reduce highway twitchiness but keep low speed manoeuvrability. Optional forward lane support must use a lookahead and never override strong input, or auto-steer in reverse. Let go of gas -> predictable coast.
- Physical Ammo candidate: measure actual wheel contact, hitch alignment, steering sign, braking, suspension and mobile frame time. Do not promote before pass; report fallback explicitly.
## P3 gameplay
- Start on a usable road facing a reachable target. Visible route cues, destination distance, checkpoint on road, completion only when slow; persistent best/completion count. Free exploration remains unrestricted. Reward without pressure; no microtransactions.
- Distinct manual reversing challenge with real rotary wheel and accurate trailer footprint, multiple difficulty levels later; no claim it is finished before end-to-end test.
## P4 QA gates
- Source syntax, physics regression (120k steps), correct geometry winding/UVs, steering symmetry, lane override and reverse no-assist.
- Actual Chromium screenshots: chase, side, driving, parking, portrait and landscape. Fail empty frame. Check logo upright and readable, car/hitch aligned, no visible terrain gaps.
- Real Android validation: 10 min free drive, no sticky touches, no invisible scene, stable >=30 FPS as target, preferably 60. Measure not assert. Compare to prior build. User quality rating, target >=50%, no self-awarded score.
- No release approval solely from numerical tests. Distinguish implemented / simulated / rendered / device-tested.
