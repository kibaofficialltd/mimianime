# MimiAnime

**Live:** https://mimianime.vercel.app · https://mimi-anime.duckdns.org
**Repo:** https://github.com/kibaofficialltd/mimianime

![MimiAnime](logo-full.png)

A pink-neon anime, manga, manhwa and novel universe — rebranded from the
Animeastral production build with a new logo, Outfit typography and a
magenta/violet theme.

Live data comes from AniList, Jikan, TMDB, AniSkip and MegaPlay. See
[API.md](API.md) for the complete API list.

## Stack

- Static React SPA (Vite production build) — no build step required
- Default watch player: MegaPlay embed (Server 2), with a native HLS backup (Server 1)
- HLS playback via hls.js for the native backup + native HLS fallback
- Vanilla static hosting, configured for Vercel
- Client-side routing with SPA fallback via `vercel.json`

## Deploy on Vercel

### Option A — Import from GitHub (recommended)

1. Push this repo to GitHub (already done if you are reading it there).
2. Open [vercel.com/new](https://vercel.com/new).
3. Import `kibaofficialltd/mimianime`.
4. Framework preset: **Other**. Build command: leave empty.
   Output directory: leave empty (root).
5. Click **Deploy**. Every push to `main` redeploys automatically.

### Option B — Vercel CLI

```bash
npm i -g vercel
vercel
```

## Local preview

```bash
npx serve -s .
```

`-s` enables the single-page-app fallback so routes like `/anime` work.

## Project layout

```
index.html               SPA shell, fonts, SEO tags
site.webmanifest         PWA manifest
vercel.json              SPA rewrites + asset caching
favicon.ico              play-button mark
logo.png                 square mascot avatar
logo-full.png            full MIMI ANIME logo
og-image.png             social sharing image
splash-*.png             mascot greetings / loading art
assets/
  index-sJCaqHXD.js      main bundle
  index-CC8hboZi.css     styles + theme overrides
  *.js                   42 lazy-loaded route chunks (incl. hls.js player)
```

## Player enhancements (`enhance.js`)

- Keyboard shortcuts: Space/K play, arrows seek/volume, F fullscreen,
  P picture-in-picture, C captions, `,`/`.` speed, `?` help
- Double-click video for fullscreen
- Help panel for the built-in backup player (hidden while the Server 2 embed is active)
- WhatsApp popup no longer auto-opens over the watch page

## Notes

- The site itself contains no ad code. Server 2 is a third-party MegaPlay embed;
  backup sources are third-party too. If a backup opens a popup, switch back to
  Server 2.
- The DuckDNS domain `mimi-anime.duckdns.org` points at Vercel with an A record
  (`216.198.79.1`). HTTPS is issued automatically by Vercel.
- The episode-list endpoint at `/api/anime/episodes/{id}` still points to the
  original Animeastral deployment (`https://animeastral.qzz.io`) because the
  static build has no backend. If you add your own backend, update the
  `qt` constant in `assets/index-sJCaqHXD.js`.
- Source maps are not published, so this repo contains the production build,
  not the original React source.
- The TMDB key and AniList client ID are public in the bundle (normal for
  client-side apps; see API.md warnings).
