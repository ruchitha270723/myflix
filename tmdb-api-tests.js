// Simple TMDB API test script using your API key.
// Run with: node tmdb-api-tests.js
//
// Requires Node 18+ (for built-in fetch).

const API_KEY = '98234069e200a3f261945312f65227f3';
const BASE_URL = 'https://api.themoviedb.org/3';

function buildUrl(path, params = {}) {
  const url = new URL(BASE_URL + path);
  url.searchParams.set('api_key', API_KEY);
  url.searchParams.set('language', 'en-US');
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, value);
    }
  });
  return url.toString();
}

async function runTest(name, fn) {
  try {
    await fn();
    console.log(`✅ ${name}`);
  } catch (err) {
    console.error(`❌ ${name}`);
    console.error(err);
  }
}

async function testTrendingEndpoint() {
  const res = await fetch(buildUrl('/trending/all/week'));
  if (!res.ok) {
    throw new Error(`Expected 2xx but got ${res.status}`);
  }
  const data = await res.json();

  if (!Array.isArray(data.results)) {
    throw new Error('Expected results to be an array');
  }
  if (data.results.length === 0) {
    throw new Error('Expected at least one trending item');
  }

  const first = data.results[0];
  if (!first.id) {
    throw new Error('Trending item missing id');
  }
}

async function testTopRatedMovies() {
  const res = await fetch(buildUrl('/movie/top_rated', { page: 1 }));
  if (!res.ok) {
    throw new Error(`Expected 2xx but got ${res.status}`);
  }
  const data = await res.json();

  if (!Array.isArray(data.results) || data.results.length === 0) {
    throw new Error('Expected non-empty top rated movies array');
  }

  const movie = data.results[0];
  if (!movie.title || typeof movie.vote_average !== 'number') {
    throw new Error('Top rated movie missing title or vote_average');
  }
}

async function testDiscoverActionMovies() {
  const res = await fetch(
    buildUrl('/discover/movie', { with_genres: '28', page: 1 })
  );
  if (!res.ok) {
    throw new Error(`Expected 2xx but got ${res.status}`);
  }
  const data = await res.json();

  if (!Array.isArray(data.results) || data.results.length === 0) {
    throw new Error('Expected non-empty action movies array');
  }

  const movieWithGenres = data.results.find(
    (m) => Array.isArray(m.genre_ids) && m.genre_ids.includes(28)
  );
  if (!movieWithGenres) {
    throw new Error('No movie with genre 28 (Action) found in results');
  }
}

async function testSearchMulti() {
  const query = 'Matrix';
  const res = await fetch(
    buildUrl('/search/multi', {
      query,
      include_adult: 'false',
      page: 1,
    })
  );
  if (!res.ok) {
    throw new Error(`Expected 2xx but got ${res.status}`);
  }
  const data = await res.json();

  if (!Array.isArray(data.results)) {
    throw new Error('Expected results to be an array');
  }

  const hasMovieOrTv = data.results.some(
    (item) => item.media_type === 'movie' || item.media_type === 'tv'
  );
  if (!hasMovieOrTv) {
    throw new Error('Expected at least one movie or TV result in search');
  }
}

async function main() {
  await runTest('Trending endpoint returns items', testTrendingEndpoint);
  await runTest('Top rated movies endpoint returns valid movies', testTopRatedMovies);
  await runTest('Discover action movies returns genre 28 items', testDiscoverActionMovies);
  await runTest('Search multi returns movie/TV results', testSearchMulti);
}

main().catch((err) => {
  console.error('Unexpected error while running tests', err);
  process.exit(1);
});

