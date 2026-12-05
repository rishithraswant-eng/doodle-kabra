# Doodle Kabra

A responsive portfolio for Doodle Kabra, built with HTML, CSS, and vanilla JavaScript.

## Included

- Mascot-and-tree landing page with pencil intro and interactive golden leaves
- Dedicated Work page with opposing project and brand placeholder shelves
- Media Presence section linking verified publication logos to original features
- Service polaroids with project photos and a scroll-driven paper plane
- Drawing studio with pen, pencil, marker, highlighter, eraser, and width controls
- Browser-only Polaroid PNG capture with camera feedback and a local download link; no uploads or database
- Scratch-to-reveal quote card with a new quote on reset
- Full-screen looping studio video and Instagram/LinkedIn links
- Separate About page, light/dark themes, and a Commission navigation placeholder
- Glass newsletter signup dialog with Kit double opt-in, an inline homepage invitation, and a persistent launcher
- `/dispatch` prototype e-newspaper with sourced archive stories; see `newsletter/README.md` for the sending workflow

## Preview locally

No dependency installation or build is required.

```sh
python -m http.server 5299 --directory dist
```

Open http://localhost:5299. The About page is available at `/about.html`.

## Deploy on Vercel

Import this GitHub repository and deploy the `main` branch. The checked-in
`vercel.json` selects the static `dist` directory. No build command, install
command, environment variables, database, or server runtime is required.

Vercel serves `/about` using clean HTML URLs. The original `/about.html` link
also resolves. Future pushes to `main` can deploy automatically once the
repository is connected to Vercel.

## Source layout

- `dist/index.html`: homepage and interactive sections
- `dist/about.html`: standalone About page
- `dist/app.js`: navigation, themes, polaroids, and video playback
- `dist/scene.js`: landing animation, tree, breeze, and leaf interactions
- `dist/drawing.js`: in-memory drawing tools
- `dist/scratch.js`: scratch card interaction and quote selection
- `dist/*.css`: shared and feature styles
- `dist/assets/`: images, logo, mascot, and video assets
- `ASSETS.txt`: asset and editorial source notes

Drawing and scratch-card state stay in memory. Only the theme preference is
stored in session storage. Assets were supplied for this portfolio; this
repository does not grant third-party reuse rights to client artwork or media.
