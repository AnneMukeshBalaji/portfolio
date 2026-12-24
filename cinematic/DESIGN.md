# Personal portfolio / particle title sequence

One continuous offline page. The first view is a typographic poster on a black screen. A moving dot leads the name, becomes the point field around the photographic portrait, then reappears as the ball in an optional letter-breaking game. Keep Projects as the section name. Profile and résumé links work without animation.

## Tokens and motion
- Screen `#030304`, type `#f6f7fb`, secondary `#b7bac5`, rule `#28292e`, action `#ff603d`. Self-hosted Manrope, italic Georgia at the close. Silver foil is reserved for the oversized PORTFOLIO lettering.
- Main column 86%, up to 1300px. At 760px and below, collapse navigation and stack project details. Keep the square portrait right of the name, up to 260px on desktop and 144px on phones.
- `motion.js` runs a skippable and replayable title sequence, typed role, indicator, menu and scroll reveals. `particles.js` reads the embedded photo's alpha and luminance and animates a seeded point cloud. The canvas rests between interactions. `game.js` handles the optional game with mouse, keyboard or touch. Pause on focus loss or when leaving the board. The About heading, introduction and skills are static in every mode. Reduced motion skips the opening sequence and leaves the game opt-in.

## Sources and local build
- `assets/mukesh.jpg`: the owner’s 720 × 720 JPEG, embedded unchanged and sampled for the particle reveal. The whole square moves so no crop or color filter is needed. Project SVGs are original illustrations, not screenshots or additional model results.
- `assets/resume.pdf`: approved one-page PDF from the prior release. Manrope Latin variable font from Google Fonts, copyright and license in `assets/OFL.txt` and embedded in the HTML.
- Edit `page.html`, `style.css`, `motion.js`, `particles.js` and `game.js`. Run `python3 cinematic/build.py` at the repository root to regenerate `index.html`. The build is offline and never publishes.
