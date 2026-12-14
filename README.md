# Veronika Hniličková: an island portfolio

A portfolio you can visit like a small art festival on a few hand-drawn islands.

**Prototype of the "Festival passport" concept** (branch `claude/project-thread-nbbkxk`). The visual
style is still the old oil-pastel one; only the structure and game loop are new.

## The loop

1. **Arrive by ferry.** A short welcome with two ways in: walk around, or go straight to the exhibits.
2. **Festival info stand.** Build an avatar (bird, tanuki or deer; something on its head; something on its
   feet; a colour), then pick up to three things you came to see (UX research, design systems, AI, fintech…).
3. **Circled map.** The camera pulls back and the stand circles the matching places in red marker.
4. **Museum.** Four exhibits (case studies). Each needs a ticket: tear off the stub to go in. The parts of the
   case study that match your interests are highlighted. Visiting an exhibit stamps your passport.
5. **Disposable camera.** Poke curiosities around the map to snap them (27 shots). You can't see the photos yet.
6. **Post office.** The film is developed (badly: thumbs, flash, blur, a date imprint), and you write a postcard:
   photos on the front, what you came for and where you found it on the back. "Send it to a colleague" copies
   a link that opens the islands with the same places circled.

| Place | Building | Content |
| --- | --- | --- |
| Festival info | stand on the pier | avatar, interests, passport and camera |
| Museum | concrete museum in a hill | 4 case studies |
| CV | white water-drop dome | experience, education, toolbox |
| Talks & workshops | brick smelter | talks, sessions, lectures, workshops |
| Post office | letter-roofed terminal + postbox | developed photos, postcard, contact |

Deep links: `?route=research,accessibility` or `#route-research--accessibility` (a postcard), `?exhibit=nordic` or `#exhibit-nordic` (one case study).

It's plain HTML, CSS and JavaScript, with no build step and no dependencies.

## Editing the content

Everything people read lives in **`js/content.js`**: places, case studies (with which interests each part
proves), the interest list and where the proof is, avatar options, and curiosities with their photo captions.
Lines marked `TODO` or `[…]` still need real content.

## Mobile-first

Phones are the main target. The CSS base styles are for phones, and larger screens are layered on with
`min-width` and `(hover: hover) and (pointer: fine)` media queries.

- **Touch controls:** tap to walk, or **hold** and the bird follows your finger. Tap a building or
  curiosity to walk over and use it. Tap targets have extra padding.
- **Panels** open as a **bottom sheet** on phones (swipe down to close) and as a centered card on wider screens.
- **In-world text** (labels, prompts, speech bubbles) is drawn at a fixed on-screen size, so it stays
  readable however far the map is zoomed out.
- Instructions switch between touch and keyboard wording (`.for-touch` / `.for-keys` in `content.js`).
- The page respects safe areas (notches, home indicator), blocks pull-to-refresh and double-tap zoom on the
  map, and gives a small vibration when you collect a stamp on Android.
- It can be added to the home screen as an app (`manifest.webmanifest` plus icons in `assets/`). Update
  the `name` in the manifest when you put in your own name.

## Running it locally

The JavaScript uses ES modules, so it needs a local server (opening the file directly won't work):

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```

## Deploying

`.github/workflows/deploy.yml` publishes the site to GitHub Pages on every push to the repository's
default branch. You only need to set this up once: in the repository's **Settings → Pages**, set
**Source** to **GitHub Actions**. The site then lives at `https://<user>.github.io/<repo>/`.

## How it's built

```
index.html        page shell: HUD, Map menu, panel dialog
css/style.css     paper and crayon UI styling
js/content.js     ✏️ your content
js/main.js        game loop, controls, camera, panels
js/festival.js    stand, passport and stamps, tickets, camera, post office
js/avatar.js      the avatar (creatures, hats, shoes)
js/world.js       islands, buildings and scenery
js/sketch.js      crayon rendering: pastel grain, wobbly lines, loop scribbles, hatching
assets/           favicon and your images
```

- **Controls:** arrow keys or WASD to move, <kbd>E</kbd> to enter. Click or tap to walk somewhere,
  or tap a building to walk there and go in. The **Map** menu lists every place, so the whole
  portfolio is reachable without playing.
- **Progress:** "x/5 found" is saved in the visitor's browser (localStorage). Finding every place shows a small thank-you.
- **Motion:** with `prefers-reduced-motion`, the bobbing, rocking and camera easing are turned off.
