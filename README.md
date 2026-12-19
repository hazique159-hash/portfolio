# Muhammad Hazique Qureshi — portfolio

A single-page portfolio built from the CV. Dark, one accent, real screenshots of the live work,
and one bounded 3D frame in the hero.

## Files

| File | What's in it |
|---|---|
| `index.html` | All the content and the page plan (the deal is in the comment at the top) |
| `styles.css` | Tokens, type scale, the twelve-column grid, every section |
| `main.js` | Header, menu, hero entrance, and the one WebGL frame |
| `assets/shots/` | Screenshots captured from the live sites (PakSafe, Vendor, Aperture, Northline) |
| `assets/icons/` | Real tool marks, fetched locally — no icon CDN at runtime |

No build step and no npm install. Three.js loads from a CDN through the import map.

## Running it

ES modules need HTTP, not `file://`:

```powershell
python -m http.server 5178
```

## The design decisions

- **kind:** service — a person is hired.
- **Palette:** the dealt `mint-pink-accounts` green accent, carried onto a dark ground. One
  accent, no gradient text, no violet anywhere.
- **Type:** Work Sans, one scale, weight 400 with 500 for buttons and labels.
- **Hero:** the dealt `split` — text left, the real thing right, top-aligned on a twelve-column grid.
- **The one effect:** the 3D object lives *inside* `.hero__visual`. It is bounded by that frame,
  stops rendering the moment the frame scrolls off screen, and has a pause button. The earlier
  version ran a particle field behind the whole page, which is what made every section read as a
  template.

### What was removed, and why

The page grain, the custom cursor, the magnetic buttons, the tilt-on-hover cards, the fade-in on
every section, the marquee, the rotating job title, the scrambling IMEI digits, the counting-up
stats and the draggable tag sphere. Each was a separate effect competing for attention; together
they were the "AI-made" signal. The hover layer that remains is quiet: cards lift 2px, photos zoom
1.03 inside their frame, buttons step and press, underlines draw.

## Checks

Built against the tasteskill rules and checked with its scripts.

- `copy-lint`: **0 FAIL, 0 WARN** (701 words).
- `gate.mjs`: **GATE: OPEN 40** after three rounds (down from 63 in round one). The open findings
  and the waivers are listed below.

### Waived, with reasons

| Check | Why |
|---|---|
| `phone-number` (×2) | The client's own number, supplied in the brief as his CV contact line. |

### Open findings, not fixed

| Check | What it wants | Why it is still open |
|---|---|---|
| `no-visual` (about, stack, experience, education), `text-only` (contact) | A picture, icon or mock in every feature section | There are no photographs of Hazique or of the places he has worked. The toolkit and contact sections now carry real tool marks; about, experience and education need a portrait and the institutions' own marks, which only he can supply. |
| `effects-fit` | No WebGL on a service page | He asked for a 3D portfolio. The effect is bounded in the hero frame and pausable. A deliberate deviation. |
| `section-height`, `one-section`, `screen-height`, `hero-fold` | Every section exactly one or two screens | Several sections land between the two on some viewport heights. Cosmetic rhythm, not a visible fault. |
| `container-edges`, `edge-left`, `split-pair`, `row-lines`, `off-grid` | Everything on the wrap's twelve lines | Most rows were moved onto the grid; a few inline elements inside cards still start off a line. |
| `hole`, `empty-area` | No empty bands | The contact section has air under its heading. |
| `moment-none`, `hero-enter` | One or two dealt "moments" | The page has the hero entrance only; no dealt moment was added. |
| `focus-visible` | A ring you can see on every tab stop | The picture links use an inset ring; the checker still wants the kit's own. |
| `copy-headings` | A noun in every heading | One heading still reads as a phrase rather than a name. |

## Things you may want to change

- **A photo of you.** This is the single biggest remaining gap — it closes most of the `no-visual`
  findings and makes the About section work. Drop one in `assets/shots/` and tell me.
- **A Vendor Management dashboard screenshot.** The card currently shows the sign-in screen,
  because the admin area needs a login and I did not sign in. A screenshot of the real dashboard
  would be much stronger.
- **affairsconnect.online did not respond** when I tried to capture it, so the Student Affairs
  entry has no screenshot. Worth checking whether the site is still up.
- **The hero has no supporting line** under the headline — you asked for it out. The facts strip
  (live projects, current role, studying) carries the detail instead. Say the word if you want a
  shorter line back in.
- **Hotel Booking and Class-Mate** have no links; add an `<a class="card__link">` when they go live.
- **Phone number** — in the contact section. Remove it if you'd rather not have it public.
- **Colours** — `--accent` at the top of `styles.css`, mirrored as `uEdge` in `main.js`.

## Accessibility and performance

- Respects `prefers-reduced-motion`: the frame holds still and the pause button starts pressed.
- Works with scripts off — the hero text is never left hidden.
- Screenshots are lazy-loaded and total under 120 KB; icons are local SVG files.
- Product names and logos are trademarks of their owners (the footer says so; `assets/icons/icons-credits.json`
  records each mark's source and licence).
