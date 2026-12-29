![Klusta](public/share.png)

# Klusta landing site

The marketing site for Klusta, the device that joins two networks into one faster connection.

The whole site is told with twenty lines. Each line is 1 Mbps: five orange ones for the first network, fifteen pink ones for the second. They write the question on the first screen (5 + 15 = ?), plug into the device, and write the answer (20).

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
| Streaming | `streaming.html` | `src/pages/streaming.js` |
| Apps | `apps.html` | `src/pages/apps.js` |
| Our story | `our-story.html` | `src/pages/story.js` |
| Get Klusta | `get-klusta.html` | `src/pages/get.js` |
| Page not found | `404.html` | `src/pages/lost.js` |

Each page story has two versions: `wide` for computers and `tall` for phones. A story is a list of keys. A key says where in the scroll it sits (`at: ['section', 0.5]` is the middle of that section) and only lists what changes from the key before it.

## Where things live

- `src/stage/shapes.js`: every shape the twenty lines can take.
- `src/stage/strands.js`: how the lines are drawn and moved.
- `src/stage/props.js`: the device, phones and TV.
- `src/stage/screens.js`: the two app screens and the film.
- `src/pages/worlds.js`: the colours of each scene.
- `partials/`: the head, header and footer that all pages share.

## The logo

The K of Klusta is two ribbons, one for each network, that pass over and under each other. It takes the place of the letter in the name, so it always reads as one word.

| File in `brand/` | Where it shows |
| --- | --- |
| `klusta.svg` | the big name in the footer |
| `klusta-small.svg` | the header, with fewer and thicker ribbons |
| `k.svg`, `k-small.svg` | the K in headlines that say Klusta, and on the app screens and TV |
| `print.svg` | the name on the box |
| `app-combine.svg`, `app-monitor.svg` | the two app icons |
| `braid.svg`, `twist.svg`, `k-ghost.svg` | the footer's edge, the list markers and the phone menu |

The browser tab, home screen and share pictures are in `public/`. The lines draw the same K in 3D, in `mark` in `src/stage/shapes.js`.

In headlines, `src/main.js` swaps the K by itself. The page text stays a normal "Klusta", so search and screen readers get the plain word.

## To replace before launch

- **Get Klusta page:** price, delivery details, and the phone, WhatsApp or shop link. All three are marked placeholders.
- **Device:** its shape is a concept. Send photos or a 3D file and change `device()` in `src/stage/props.js`.
- **Apps:** the names Klusta Combine and Klusta Monitor, their screens and their numbers are concepts.
- **Site address:** set `SITE` in `vite.config.js`, so the share picture shows in chats and posts.
- **Speeds:** 5, 15 and about 20 Mbps are shown as an example, not a test result.

## Motion and small phones

- Scrolling is the browser's own. Nothing takes it over.
- Visitors who ask their device for less motion get one still picture per section.
- If the 3D can't start, the pages still work as text.
- The picture quality drops by itself when a device is slow.
