# Doodle challenge

The drawing studio defaults to six unique random prompts, 30 seconds per round. Visitors explicitly start each round, can finish early, pause the timer, or switch to Free draw. Changing mode preserves that page's drafts and automatically pauses the challenge. Backgrounding the page pauses it too.

Finished rounds are small canvases held in memory. The gallery has no individual download controls. After all six rounds, the existing Kit signup gate unlocks a single PNG: six labelled doodles in a 3-by-2 black Polaroid sheet, with “made by me” and the mascot. Free draw retains its single black Polaroid export. Export preserves the drawing's proportions.

No drawings are uploaded or stored in a database or localStorage. Navigating away, reloading or explicitly playing again clears the temporary collection. Newsletter subscriptions still go to Kit. Opening the newspaper preview uses a new tab to preserve the drawing session.

Timer/state checks: `node doodle-challenge-check.cjs`.
Signup checks: `node capture-signup-check.cjs`.
The challenge does not perform AI recognition or send drawings to Google. Quick, Draw! was reviewed as a reference for clear prompt-and-timer interaction.
