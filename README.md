![Klusta](public/share.png)

# Klusta landing site

The marketing site for Klusta, which keeps live events on air by sharing one stream across Wi-Fi, Ethernet and mobile data.

The whole site is told with 21 lines: seven for Wi-Fi, seven for Ethernet, seven for mobile data. They plug into a live picture and run around it as its frame. Visitors can pull a plug out and watch the other networks carry on.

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
- `src/stage/screens.js`: the live footage in `src/live/`, and the app screenshots in `src/screens/`.
- `src/pages/machine.js`: the live picture with its three plugs, shared by Home and How it works.
- `partials/plugs.html`: the three plugs visitors can pull. They are real buttons, so keyboards and screen readers can use them.
- `src/cast.js`: the live screen over the picture: comments, hearts, viewers, and the look of each platform. The names, comments and numbers are samples.
- `src/weave.svg`: the satin threads on the main button. `braid-a.svg` and `braid-b.svg` are the two ribbons under the links.
- `src/platforms.js`: the four platform logos, from simpleicons.org (CC0). `partials/dock.html` is the small platform picker.
- `src/pages/worlds.js`: the colours of each scene, taken from klusta.app.
- `src/planner.js`: plan prices and the helper on the Plans page. The same prices are written in `index.html` and `plans.html`.
- `partials/`: the head, header and footer that all pages share.

In a story, `lit` says how awake each network is, `cut` cuts one, and `play: 1` lets visitors cut them. `hold: 1` fits the live picture to the free space above the words, `ui: 1` puts the live screen on it, and `fill: 1` flies into it until it fills the screen.

## The live footage

The picture is a 16 second loop of real stage footage: a singer, a guitarist, a bass player and the crowd. The clips are numbers 478, 475, 471 and 4188 from mixkit.co, under its free licence, cut together and coloured to match Klusta's blues.

To show your own event, replace these files in `src/live/` and keep the names. Get the people in it to agree first.

| File | What it is |
| --- | --- |
| `live.mp4` | H.264, 1280x720, no sound, about 2 MB |
| `live-small.mp4` | the same at 640x360, for phones |
| `live.webm` | VP9, for browsers without H.264 |
| `live.webp` | the first frame, shown while the video loads |

`host.webp` is the profile picture of the sample channel, a frame from the film. `people.webp` holds the eight faces in the live chat, side by side in the order listed in `src/people.js`. They are stock portraits from Unsplash, cropped but not altered: 1523824921871-d6f1a15151f1, 1522529599102-193c0d76b5b6, 1507152832244-10d45c7eda57, 1531384441138-2736e62e0919, 1531123897727-8f129e1688ce, 1530785602389-07594beb8b73, 1506277886164-e25aa3f4ef7f, 1611432579699-484f7990b127. The names and comments beside them are made up, so swap in people who have agreed if you can.

A dark picture with one clear subject works best, because words sit on its left side when it fills the screen.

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
- **Platforms:** YouTube, Facebook, Instagram and TikTok are shown as examples. Check that Klusta can send to each one.
- **Numbers:** 1,000 kbps a network and 3,000 kbps in total are samples, as on klusta.app.

## Motion and small phones

- Scrolling is the browser's own. Nothing takes it over.
- Visitors who ask their device for less motion, or to save data, get a still picture in place of the video. With less motion, each section is also one still scene.
- If the 3D can't start, the pages still work as text.
- The picture quality drops by itself when a device is slow.
