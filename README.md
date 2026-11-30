# Lalawatch

Lalawatch is a responsive, theme-aware streaming discovery application built with Next.js. It brings movies, TV shows, and anime into a single browsing experience with popular and trending catalogs, search, detailed title pages, trailers, episode selection, and an embedded playback experience.

Lalawatch is a media discovery and player interface. It does not host, upload, or distribute media files. Title information comes from movie and anime metadata providers, while playback is provided by an external streaming player.

## Features

- **Unified home experience** - Featured movie, TV, and anime banners plus curated catalog rows.
- **Movie discovery** - Trending, popular, top-rated, genre, and search results.
- **TV discovery** - Popular and trending shows with season and episode metadata.
- **Anime discovery** - Popular anime with cast, recommendations, descriptions, and episode controls.
- **Comfort shows** - A dedicated collection of preselected TV shows.
- **Live search** - Debounced TMDB multi-search for movies and TV shows.
- **Infinite catalogs** - Movies and TV shows load additional popularity-sorted pages as the user scrolls.
- **YouTube previews** - Hovering over supported movie and TV cards can reveal a muted trailer preview.
- **Embedded playback** - Movies, TV episodes, and anime episodes open in an external streaming player.
- **Playback controls** - TV season/episode selection, anime episode selection, next-episode controls, autoplay options, and full-screen watch mode.
- **Saved playback progress** - Individual watch positions are stored in the browser's `localStorage`.
- **Light and dark themes** - A theme switcher with persistent app-wide styling.
- **Responsive UI** - Catalog grids and navigation adapt across mobile, tablet, and desktop layouts.

## How Lalawatch Works

### Data sources

#### TMDB

The TMDB API provides:

- Trending and popular movies
- Top-rated movies
- Movie details and cast
- Similar titles
- TV show details and seasons
- Trending and popular TV shows
- Genres
- Multi-search results
- YouTube trailer references

TMDB calls are grouped in `lib/tmdb.ts`. Most server-facing requests append the configured API key and use Next.js fetch caching where appropriate.

#### Anime metadata

The anime metadata service provides the anime catalog and anime detail data, including:

- English, Romaji, and native titles
- Cover and banner artwork
- Episode count and format
- Average score and popularity
- Genres and descriptions
- Characters and Japanese voice actors
- Similar anime recommendations

Anime metadata queries are defined in the anime data helper module and are cached for one hour.

### Application flow

```text
Browser
  |
  |-- Next.js App Router pages
  |     |-- Home, Movies, TV Shows, Anime, Search
  |     `-- Detail and watch pages
  |
  |-- Server/data helper modules
  |     |-- lib/tmdb.ts
  |     `-- Anime metadata helper
  |
  |-- External APIs
        |-- api.themoviedb.org
        `-- Anime metadata service

Watch page
  |
  |-- Resolves the media provider ID
  |-- Loads title and episode information
  `-- Embeds the external streaming player
        |
        `-- Saves time updates back to browser localStorage
```

### Watch URL format

The watch route is:

```text
/watch/{type}/{id}
```

Supported types are `movie`, `tv`, and `anime`.

Examples:

```text
/watch/movie/550
/watch/tv/1399?season=1&episode=1
/watch/anime/5114?episode=1
```

Useful watch-page query parameters include:

| Parameter | Purpose | Example |
| --- | --- | --- |
| `season` | Initial TV season | `season=2` |
| `episode` | Initial episode | `episode=5` |
| `fullscreen` | Render a borderless full-screen player layout | `fullscreen=1` |
| `progress` | Resume from an explicit playback position in seconds | `progress=180` |
| `autoplay` | Enable or disable autoplay | `autoplay=false` |
| `nextEpisode` | Show the next-episode option | `nextEpisode=true` |
| `episodeSelector` | Enable episode selection within the external player | `episodeSelector=true` |
| `autoplayNextEpisode` | Enable automatic progression to the next episode | `autoplayNextEpisode=true` |
| `color` | Set the player accent color as a six-digit hex value | `color=DC2626` |

When a watch URL does not provide progress explicitly, Lalawatch looks for a browser-local key shaped like:

```text
lalawatch:progress:{mediaType}:{mediaId}:{season}:{episode}
```

Anime progress is stored using season `1`, because anime episodes do not use a TMDB season structure.

## App Routes

| Route | Description |
| --- | --- |
| `/` | Home page with featured titles and curated catalog rows |
| `/movies` | Popular movie catalog with infinite loading |
| `/movies/[id]` | Movie details, cast, and related titles |
| `/tv-shows` | Popular TV catalog with infinite loading |
| `/tv-shows/[id]` | TV details, cast, similar titles, and episode navigation |
| `/anime` | Popular anime catalog with infinite loading |
| `/anime/[id]` | Anime details, episodes, cast, and recommendations |
| `/search` | Debounced movie and TV search |
| `/my-comfort-show` | Curated comfort TV show collection |
| `/watch/[type]/[id]` | Embedded player for a movie, TV show, or anime |

## API Routes

| Endpoint | Purpose |
| --- | --- |
| `/api/search?query=&page=` | Search TMDB for movies and TV shows |
| `/api/catalog/movies?page=` | Load the next movie catalog page |
| `/api/catalog/tv-shows?page=` | Load the next TV catalog page |
| `/api/catalog/anime?page=` | Load the next anime catalog page |
| `/api/tv/[id]/season/[season]` | Fetch details for a TMDB TV season |
| `/api/search/video/[type]/[id]` | Find a suitable YouTube trailer for a movie or TV show |

The catalog endpoints validate page numbers and limit supported catalog pages to 500. The catalog components automatically request the next page with an `IntersectionObserver`.

## Tech Stack

- [Next.js 16](https://nextjs.org/) - App Router, server components, API routes
- [React 19](https://react.dev/) - UI rendering
- [TypeScript](https://www.typescriptlang.org/) - Typed application code
- [Tailwind CSS 4](https://tailwindcss.com/) - Utility-first styling
- [shadcn-style UI primitives](https://ui.shadcn.com/) - Shared interface components
- [Radix UI](https://www.radix-ui.com/) - Accessible UI primitives
- [Lucide React](https://lucide.dev/) - Icons
- [TMDB](https://www.themoviedb.org/) - Movie and TV metadata
- Anime metadata GraphQL service
- External embedded playback service

## Project Structure

```text
lalawatch/
├── app/
│   ├── api/                 # Search, catalog, season, and trailer endpoints
│   ├── anime/               # Anime catalog and detail pages
│   ├── movies/              # Movie catalog and detail pages
│   ├── tv-shows/            # TV catalog and detail pages
│   ├── search/              # Multi-search page
│   ├── watch/[type]/[id]/   # Embedded watch experience
│   └── page.tsx             # Home page
├── components/
│   ├── anime/               # Anime cards, rows, cast, and episodes
│   ├── layout/              # Navigation, hero, and theme controls
│   ├── movie/               # Movie cards, rows, search, and catalog UI
│   ├── player/              # External streaming player integration
│   ├── search/              # Debounced search interface
│   └── tv/                  # TV episode UI
├── lib/
│   ├── anime metadata helper # Anime catalog and detail queries
│   ├── comfort-shows.ts     # Curated comfort-show IDs
│   ├── tmdb.ts              # TMDB API helpers
│   └── utils.ts             # Shared utilities
└── public/                  # Static assets
```

## Prerequisites

- Node.js 20 or newer is recommended
- npm (included with Node.js)
- A TMDB API key

The public anime metadata endpoint does not require API credentials for the implemented catalog and detail queries.

## Environment Setup

Create `lalawatch/.env.local` or update `lalawatch/.env`:

```dotenv
TMDB_API_KEY=your_tmdb_api_key
TMDB_BASE_URL=https://api.themoviedb.org/3
TMDB_IMAGE=https://image.tmdb.org/t/p/original
TMDB_API_READ_ACCESS_TOKEN=your_tmdb_read_access_token
```

Required for normal TMDB-backed browsing:

- `TMDB_API_KEY`
- `TMDB_BASE_URL`

Optional but supported by the current environment:

- `TMDB_API_READ_ACCESS_TOKEN`
- `TMDB_IMAGE`
The anime provider client credentials are not required by the existing public metadata requests. Do not commit real API credentials. Keep secrets in environment files and verify that `.env*` files are ignored by Git.

To obtain a TMDB key, create an account and API application from the [TMDB API documentation](https://developer.themoviedb.org/docs/getting-started).

## Install and Run

From the repository root:

```bash
cd lalawatch
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Available scripts:

```bash
npm run dev    # Start the Next.js development server
npm run build  # Create a production build
npm start      # Serve the production build
npm run lint   # Run ESLint
```

To validate a production build:

```bash
npm run lint
npm run build
npm start
```

## Image Configuration

`next.config.ts` allows optimized Next.js images from:

- `image.tmdb.org`
- The configured anime artwork host

The app uses TMDB posters, backdrops, and profile images, plus anime cover and character artwork.

## Playback Notes

The player is loaded inside an iframe from the configured external player service. Lalawatch constructs URLs using:

- TMDB IDs for movies
- TMDB IDs plus season and episode numbers for TV shows
- Anime provider IDs plus episode numbers for anime

The player reports time updates through `window.postMessage`. Lalawatch verifies the message origin and iframe window source before storing progress.

Playback availability depends on the external provider and may vary by title, region, and provider behavior. Lalawatch does not control or guarantee stream availability.

## Development Notes

- Movie and anime metadata requests happen on the server side where metadata is loaded through page components or API routes.
- Search input is debounced by 500 ms.
- Catalog cards sort popularity values locally and remove duplicate titles when loading more pages.
- TV seasons numbered `0` and seasons with no episodes are excluded from the player season selector.
- Invalid IDs and missing anime records return Next.js 404 pages.
- The watch player restores local progress before rendering to prevent playback position flicker.
- External player messages are accepted only from the configured player origin and its matching iframe.

## Contributing

1. Create a feature or fix branch.
2. Keep changes focused and consistent with the existing App Router structure.
3. Reuse the movie and anime helper modules for data requests.
4. Preserve responsive and theme behavior.
5. Run `npm run lint` and `npm run build` before opening a pull request.
