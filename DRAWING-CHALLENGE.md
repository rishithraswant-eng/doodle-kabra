# Six-doodle challenge

Six random easy prompts, 20 seconds each. Start once; timer expiry and Finish early save the current drawing in page memory and advance automatically after a 1.5-second prompt transition. Pause, hidden-page handling and an optional untimed mode are supported. Untimed rounds advance with Next doodle.

After six rounds, results appear in a 3 × 2 gallery. Save all six doodles exports one black Polaroid PNG locally, with each prompt and mascot. Newsletter/community joining is optional. No drawing is uploaded.

Run `node doodle-challenge-check.cjs`, `node drawing-input-check.cjs` and `node polaroid-layout-check.cjs` for model/input/export checks.

The browser regression `node brief-browser-check.cjs` requires Playwright and an installed browser; set PLAYWRIGHT_MODULE to a module location and BROWSER_CHANNEL to msedge if appropriate. It serves local source via request interception, checks 16 page/viewport combinations, six enquiry categories, mocked provider success/failure, full automatic challenge progression and free PNG download. It sends no real email. Screenshots and test download go under tmp/.
