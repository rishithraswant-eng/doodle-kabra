# Client review — 18 December 2026

- Drawing instructions are permanently visible ordinary content; no disclosure toggle.
- Restored all nine previously selected collaboration photos. Six are named using the user’s explicit mappings: Allu Arjun (photo 4), Rana Daggubati (5), Aman Gupta (6), Murali Sharma (7, correcting the earlier Ashutosh Rana label), Malaika Arora (8), Saina Nehwal (9). Photos 1–3 stay unlabelled.
- Moved Humans of Hyderabad and WE Hub story cards from Work to Our Story, directly before Out of the Sketchbook.
- Replaced the scrapbook photo section with three portrait reel frames. These use existing studio photos as clearly labelled covers, not claimed video stills. Instagram previews load only after an explicit click; direct links always remain available. No autoplay, video downloads, scraped videos or expiring CDN poster URLs.
- Removed the entire Beyond the Doodles purpose section at the user’s request.

## Client-selected reels

https://www.instagram.com/p/De2I72cvJTO/ — Saina Nehwal artwork.
https://www.instagram.com/p/DerIxUJzTE8/ — IKEA Hyderabad wall mural.
https://www.instagram.com/p/DcWa7tNpgV6/ — Doodle Kabra’s pen-to-classroom/wall/workshop story.

The post subjects were checked against their public Instagram descriptions. Instagram controls preview availability and may require sign-in; each frame retains a direct Watch on Instagram link.

## Validation

Responsive checks at 1440, 768, 390 and 320 pixels; permanent instruction visibility; nine collaboration photos; story-card placement; three lazy-by-user-action iframe previews and exact outbound links; light-only preference; enquiry failure/success handling with mocked provider; complete 20-second six-round challenge; local combined Polaroid download; pause and untimed mode. No real email was sent by tests. Instagram iframe behavior was tested using an isolated provider stub; external playback remains controlled by Instagram.

## Follow-up: direct reel navigation

Each entire phone frame is now a normal accessible link to its Instagram post, opening a new tab. Removed the preview-loading controls, iframe creation script and unavailable-preview text. Studio photos remain labelled as photographs.

## Homepage LinkedIn stories and larger collaboration images

Replaced the homepage community block with three framed, full-card LinkedIn links. Public post text was checked through the supplied short links:

- https://lnkd.in/p/dszT4Jrc — Still Becoming: Pride of Telangana and the Saina Nehwal artwork.
- https://lnkd.in/p/dSzyFkNS — Grant Thornton Bharat recognition.
- https://lnkd.in/p/deHRy36f — Samsung tablet doodling workshop.

Cards use concise original summaries and client-provided photos/logos, with no copied engagement counters or invented dates. Other community invitations remain in their existing locations.

Collaboration cards now measure 200 px on desktop / 156 px on mobile, with full 188 px / 144 px image squares. Removed landscape letterboxing and adjusted crops for the confirmed subjects. They remain smaller than the project cards.

## Final phone and tablet audit

Checked Home, Our Work, Our Story, Let's Create and the Dispatch prototype at 320×568, 375×667, 390×844, 430×932, 768×1024, 820×1180, 1024×768, 1180×820 and 1440×900. All 45 layouts passed overflow, rendered-image, visible-heading clipping and page JavaScript error checks. Visually reviewed phone and tablet screenshots.

Replaced remaining decorative heart, replay, Undo and newsletter sparkle glyphs with inline SVG drawings; replaced the copied-brief checkmark with plain confirmation text. Increased small touch targets, adjusted the tablet hero annotation to clear the pencil, and preload each looping row's images as it approaches the viewport to avoid delayed blank cards.

`responsive-touch-check.cjs` passes at six phone/tablet sizes, including touch navigation, four pen types, width/colour/paper controls, ink in all four canvas corners, Undo/Clear, rotation preserving drawings, pause/resume, all six rounds and the combined PNG download, form validation and mocked failure/retry/success, FAQs and newsletter load-failure fallback. The full timed drawing/form regression also passed. Provider submissions were mocked; no real emails or subscriptions were sent.

Environment: Microsoft Edge/Chromium with touch and device viewport emulation on Windows. Physical iPhone/iPad and Safari were not available; this is not a claim of physical-device Safari certification. External Instagram/LinkedIn playback, community destination availability and actual email inbox placement remain controlled by their providers/client setup.
