# MimiAnime — every API the site calls

Extracted from the production bundle (2026-12-15). All calls are made from the
browser; there is no server of your own for anime data except the endpoints
under `/api/*` on the site domain and the Railway download server.

> MimiAnime is a rebrand of the Animeastral build. The internal API host is
> still `https://animeastral.qzz.io` for the episode-list endpoint.

## 1. AniList — GraphQL (anime, manga, characters, users)
- Base: `https://graphql.anilist.co` — POST, JSON `{query, variables}`
- Auth: `Authorization: Bearer <token>` when logged in
- OAuth: `https://anilist.co/api/v2/oauth/authorize?client_id=47241&response_type=token`
  (token returned in URL hash, stored as `animeastral_anilist_token`)
- Operations used:
  - search: `Page.media(search, type, sort: SEARCH_MATCH, isAdult)`
  - trending: `Page.media(sort: TRENDING_DESC, type: ANIME, isAdult: false)`
  - top ranked / filters: `Page.media(sort: $sort, seasonYear, season, format, status)`
  - upcoming: `Page.media(status: NOT_YET_RELEASED, sort: POPULARITY_DESC)`
  - airing schedule: `Page.airingSchedules(start, end)`
  - detail: `Media(id)` with characters, staff, relations, recommendations,
    trailer, nextAiringEpisode, coverImage, bannerImage
  - user: profile + `MediaListCollection` / `MediaListEntry`
  - user page links: `https://anilist.co/user/<name>`,
    `https://anilist.co/character/<id>`

## 2. Jikan v4 (MAL) — episode lists
- Base: `https://api.jikan.moe/v4`
- `GET /anime/{malId}/episodes?page={n}` — episode titles/numbers

## 3. TMDB — movies & TV
- Base: `https://api.themoviedb.org/3`
- API key (public in bundle): `b61a2144fe43b143498fc39948320d99`
- `GET /discover/movie`, `GET /discover/tv`
- `GET /movie/{id}`, `GET /tv/{id}`, `GET /tv/{id}/season/{season}`
- `GET /search/multi`
- Images: `https://image.tmdb.org/t/p/w500{poster_path}`

## 4. AniSkip — intro skip times
- `GET https://api.aniskip.com/v2/skip-times/{malId}/{episode}?types[]=op&episodeLength=0`
- Cached in localStorage under `skip-intro-<malId>:<episode>`

## 5. MegaPlay — Server 2 streams (embed + download)
- Embed: `https://megaplay.buzz/stream/ani/{anilistId}/{episode}/{sub|dub}`
- Fetch through CORS proxies, tried in order:
  1. `https://corsproxy.io/?url=<encoded>`
  2. `https://api.allorigins.win/get?url=<encoded>`
  3. `https://api.codetabs.com/v1/proxy?quest=<encoded>`

## 6. Railway download server — "Server 1"
- Base: `https://app-decompiling-production.up.railway.app`
- `GET /api/catalog/search?provider=mirudl&q={title}`
- `GET /api/catalog/episodes?provider=mirudl&animeId={id}`
- `GET /api/mirudl/play?episodeId={id}&lang={jpn|eng}&quality={q}`
  → returns `proxyHlsUrl`, `proxySelectedHlsUrl`, `downloadUrl`, `subtitles`,
    `variants`, `selectedQuality`
- `GET /api/proxy/hls` and `GET /api/download` — stream/download links
- `GET /api/proxy/subtitle` — subtitle tracks
- Alternate catalog used by the download tab:
  - `GET /api/anifam/search?q={title}`
  - `GET /api/anifam/anime/{id}`
  - `GET /api/anifam/episodes/{id}`
  - `POST /api/anifam/play` `{episodeId, track, serverIndex?}`

## 7. Site's own domain — animeastral.qzz.io
- `GET /api/anime/episodes/{anilistId}` — custom episode list
- All other `/api/*` above are the same origin in production.

## 8. Embedded players / external
- MegaPlay iframe: `https://megaplay.buzz/stream/ani/...`
- Movies/TV embed: `https://proxy.garageband.rocks/embed/movie/{tmdbId}`,
  `.../embed/tv/{tmdbId}/{season}/{episode}`
- Trailers: `https://www.youtube-nocookie.com/embed/{youtubeId}`
- WhatsApp channel: `https://whatsapp.com/channel/0029VaqhhiQA2pL54CiJ0x2p`

## Not APIs (site links only)
- `https://animeastral.qzz.io` — canonical URL / OG tags
- `https://anilist.co/signup` — signup link
