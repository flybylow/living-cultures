# humanmachine.art

Site of Ward De Muynck / Human Machine. Every push to `main` deploys to humanmachine.art (Vercel);
every other branch gets its own preview URL.

## What lives where

| URL | Source | How it changes |
| --- | --- | --- |
| `/` and `/projects/` | `src/app/`, copy in `src/content/site.ts` | edit the text in `site.ts` |
| `/projects/wild-cultures/` | `public/projects/wild-cultures/` (exported, don't edit by hand) | `python3 tools/publish_board.py` |
| `/ehin`, `/wild-cultures` | redirects in `next.config.ts` | — |
| `/prototypes/<name>/` | static sketches in `public/prototypes/` (see its README) | edit the sketch |

The video editor (HyperFrames Studio, raw footage, renders) stays local in `~/dev/videoEdits`.
Only finished exports come into this repo.

## Update the board or its videos

1. Edit texts in Studio, or re-render a video and copy it into `footage/board/` as before.
2. `python3 tools/publish_board.py` (runs export_web.py, copies only the files the board uses,
   makes web-sized videos if ffmpeg is installed, takes the newest PDF from `renders/`).
3. Check locally with `npm run dev`, then `python3 tools/publish_board.py --push`.

## Develop

```bash
npm install
npm run dev
```
