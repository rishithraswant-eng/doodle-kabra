# Doodle challenge

The drawing studio defaults to six unique random prompts, 30 seconds per round. Visitors explicitly start each round, can finish early, pause the timer, or switch to Free draw. Changing mode preserves that page's drafts and automatically pauses the challenge. Backgrounding the page pauses it too.

Finished rounds are small canvases held in memory. The gallery has no individual download controls. After all six rounds, the existing Kit signup gate unlocks a single PNG: six labelled doodles in a 3-by-2 black Polaroid sheet, with “made by me” and the mascot. Free draw retains its single black Polaroid export. Export preserves the drawing's proportions.

No drawings are uploaded or stored in a database or localStorage. Navigating away, reloading or explicitly playing again clears the temporary collection. Newsletter subscriptions still go to Kit. Opening the newspaper preview uses a new tab to preserve the drawing session.

Timer/state checks: `node doodle-challenge-check.cjs`.
Signup checks: `node capture-signup-check.cjs`.
The challenge does not perform AI recognition or send drawings to Google. Quick, Draw! was reviewed as a reference for clear prompt-and-timer interaction.

Prompt rotation now uses 320 playful combinations, reserving six unique prompts per new game. Only prompt history is saved in browser localStorage, so reloads avoid repeats until the pool is exhausted. Clearing browser data or using a different device starts a new history. Storage restrictions fall back to memory for the current page. No drawing or email is stored there. Each challenge caption includes the mascot on its right; free-draw exports include @doodlekabra under made by me.

Drawing input recovery: mouse, pen and touch track the active pointer independently of capture support. Window release, cancellation, blur and hidden-page events finish interrupted strokes. Empty or unsupported coalesced-event APIs fall back to the current movement. Pending render frames reset during cleanup; zero-size layouts do not overwrite canvas dimensions. Regression checks: `node drawing-input-check.cjs`.

Canvas sizing correction: the desktop height cap (420px) combined with an automatic width and 16:9 aspect ratio caused the canvas wrapper to shrink to about 747px inside an 898px drawing window. Setting the wrapper width explicitly to 100% prevents this aspect-ratio transfer and makes the entire white drawing surface interactive. This was a layout problem, separate from pointer recovery.
