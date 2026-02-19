# MyFlix – Netflix-style TMDB Frontend

This is a very small frontend app that looks similar to the Netflix landing page and uses the TMDB v3 API to display movies.

It was built using only static assets (`index.html`, `style.css`, `app.js`) and the TMDB documentation here: [`TMDB Getting Started`](https://developer.themoviedb.org/docs/getting-started).

## Files

- `index.html` – layout and structure
- `style.css` – dark Netflix-like styling with hero and horizontal rows
- `app.js` – TMDB requests and DOM rendering
- `package.json` – optional helper to run a simple static server

## Running the app

You can run this in two simple ways:

### 1. Open directly in the browser

1. Make sure all files are in the same folder.
2. Double-click `index.html` or open it via your browser.

TMDB usually allows CORS from file origins, so this should work in most modern browsers.

### 2. Run a small local server (Node.js)

1. Install Node.js if you do not have it.
2. In this folder, run:

   ```bash
   npm install
   npm run start
   ```

3. Open the URL that `serve` prints (typically `http://localhost:3000` or `http://localhost:5000`).

## How it works

- Uses your TMDB API key in `app.js` to fetch:
  - Trending content for the hero and "Trending Now" row
  - Top Rated movies
  - Discover queries for genres (Action, Comedy, Horror, Romance, Documentaries)
- Renders:
  - A large hero banner with backdrop, title, and overview
  - Multiple horizontally scrollable rows of posters
  - A search bar that shows movie/TV search results in an extra row

## Attribution

This product uses the TMDB API but is not endorsed or certified by TMDB.

