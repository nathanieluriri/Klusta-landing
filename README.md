![Klusta](public/share.png)

# Klusta landing site

The marketing site for Klusta, which keeps live events on air by sharing one stream across Wi-Fi, Ethernet and mobile data.

The whole site is told with 21 lines: seven for Wi-Fi, seven for Ethernet, seven for mobile data. They feed a live picture. Visitors can switch a network off and watch the other lines carry on.

## Run it

```sh
npm install
npm run dev
```

`npm run build` writes a plain static site to `dist/`. Any static host can serve it.

## Pages

| Page | File | 3D story |
| --- | --- | --- |
| Home | `index.html` | `src/pages/home.js` |
| How it works | `how-it-works.html` | `src/pages/how.js` |
| Setup | `setup.html` | `src/pages/setup.js` |
| Plans | `plans.html` | `src/pages/plans.js` |
| Our story | `our-story.html` | `src/pages/story.js` |
| Try it free | `get-klusta.html` | `src/pages/get.js` |
| Page not found | `404.html` | `src/pages/lost.js` |

Each page story has two versions: `wide` for computers and `tall` for phones. A story is a list of keys. A key says where in the scroll it sits (`at: ['section', 0.5]` is the middle of that section) and only lists what changes from the key before it.

## Where things live

- `src/stage/shapes.js`: every shape the lines can take.
- `src/stage/strands.js`: how the lines are drawn, moved and cut.
- `src/stage/props.js`: the device, laptop, monitor, phone and live picture.
- `src/stage/screens.js`: the drawn broadcast, and the app screenshots in `src/screens/`.
- `src/pages/worlds.js`: the colours of each scene, taken from klusta.app.
- `src/planner.js`: plan prices and the helper on the Plans page. The same prices are written in `index.html` and `plans.html`.
- `partials/`: the head, header and footer that all pages share.

In a story, `lit` says how awake each network is, `cut` cuts one, and `play: 1` lets visitors cut them.

## The logo

The K of Klusta is two ribbons that pass over and under each other. It takes the place of the letter in the name, so it always reads as one word.

| File in `brand/` | Where it shows |
| --- | --- |
| `klusta.svg` | the big name in the footer |
| `klusta-small.svg` | the header, with fewer and thicker ribbons |
| `k.svg`, `k-small.svg` | the K in headlines that say Klusta |
| `print.svg` | the name on the box |
| `braid.svg`, `k-ghost.svg` | the footer's edge and the phone menu |

The browser tab, home screen and share pictures are in `public/`. The lines draw the same K in 3D, in `mark` in `src/stage/shapes.js`.

In headlines, `src/main.js` swaps the K by itself. The page text stays a normal "Klusta", so search and screen readers get the plain word.

## Check before launch

- **Device:** its shape is a concept. Send photos or a 3D file and change `device()` in `src/stage/props.js`.
- **Links:** downloads, support, privacy and terms point to klusta.app. Change them if this site takes over that address.
- **Closed for now:** several pages say that checkout and new plans are closed. Remove those lines when they open.
- **Site address:** set `SITE` in `vite.config.js`, so the share picture shows in chats and posts.
- **Numbers:** 1,000 kbps a network and 3,000 kbps in total are samples, as on klusta.app.

## Motion and small phones

- Scrolling is the browser's own. Nothing takes it over.
- Visitors who ask their device for less motion get one still picture per section.
- If the 3D can't start, the pages still work as text.
- The picture quality drops by itself when a device is slow.
