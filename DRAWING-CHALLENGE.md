# Six little doodles

The homepage drawing window contains one six-round challenge. Each prompt is a simple subject (for example, a bear, cloud or cup), with 20 seconds of active drawing. The yellow prompt card appears before each round; the user starts the timer explicitly. The Mac-style window, pen, pencil, marker, highlighter, eraser, width, ink, paper, undo and clear controls remain. Free draw has been removed.

The visual treatment, wording and illustrated details belong to the Doodle Kabra design. The reference supplied by the user informed the timed prompt flow; no Google assets, neural-network recognition, scoring or public drawing-data collection are used.

A pool of 60 simple subjects is randomized. Prompt history alone is kept in localStorage to avoid repetition until the pool is exhausted. A new key separates this easier pool from the retired compound prompts. Blocked storage falls back to memory. The timer pauses while the page is hidden and can be paused manually.

Six small canvases stay in page memory. After all six rounds, the 3-by-2 collection appears and Save all six doodles opens the existing single-opt-in Kit signup gate. Successful signup generates one PNG in the existing black Polaroid frame, with each prompt on the left and the mascot on its right. Closing signup cancels the download and keeps the drawings. No drawing is uploaded, persisted to a website database or downloaded individually. Kit and commission email delivery are separate and retained.

The canvas has an explicit width of 100%, preventing the desktop height cap from narrowing the drawable region. Mouse, touch and pen input support interrupted-stroke recovery and browsers without coalesced samples or reliable pointer capture.

Checks: `node doodle-challenge-check.cjs`, `node drawing-input-check.cjs`, `node polaroid-layout-check.cjs`, `node capture-signup-check.cjs`, `node commission-check.cjs`, `node commission-delivery-check.cjs`, `node performance-check.cjs`.
