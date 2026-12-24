Design board: a two-player clothes design page that turns ideas into one sheet for a tailor.

Static page plus five small API routes on Vercel. Data lives in a private Vercel Blob store, keyed by an unguessable board code in the link. Player names are entered on the board and stored there, never in this repo.

- `doll.js` draws the character and clothes as SVG
- `app.js` board, design, duo and send screens
- `api/shop.js` hand-checked allowlist of shop pieces
- `api/view.js` read-only link for the tailor, shows only what belongs on the sheet
