const API_KEY = '98234069e200a3f261945312f65227f3';
const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_BASE_ORIGINAL = 'https://image.tmdb.org/t/p/original';
const IMG_BASE_POSTER = 'https://image.tmdb.org/t/p/w342';

const heroSection = document.getElementById('hero');
const heroTitle = document.getElementById('heroTitle');
const heroOverview = document.getElementById('heroOverview');
const searchInput = document.getElementById('searchInput');

const rows = {
  trending: document.getElementById('row-trending'),
  topRated: document.getElementById('row-top-rated'),
  action: document.getElementById('row-action'),
  comedy: document.getElementById('row-comedy'),
  horror: document.getElementById('row-horror'),
  romance: document.getElementById('row-romance'),
  documentary: document.getElementById('row-documentary'),
  search: document.getElementById('row-search'),
};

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

async function fetchJson(path, params) {
  const url = buildUrl(path, params);
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`TMDB request failed: ${response.status}`);
  }
  return response.json();
}

function truncate(text, maxLength = 160) {
  if (!text) return '';
  return text.length > maxLength ? `${text.slice(0, maxLength - 1)}…` : text;
}

function createPosterElement(item) {
  const container = document.createElement('div');
  container.className = 'poster';

  const img = document.createElement('img');
  img.loading = 'lazy';
  img.alt = item.title || item.name || 'Poster';
  img.src = item.poster_path
    ? `${IMG_BASE_POSTER}${item.poster_path}`
    : 'https://via.placeholder.com/342x513/141414/ffffff?text=No+Image';

  const title = document.createElement('div');
  title.className = 'poster-title';
  title.textContent = item.title || item.name || '';

  container.appendChild(img);
  container.appendChild(title);

  container.addEventListener('click', () => {
    if (item.backdrop_path) {
      heroSection.style.backgroundImage = `url(${IMG_BASE_ORIGINAL}${item.backdrop_path})`;
    }
    heroTitle.textContent = item.title || item.name || '';
    heroOverview.textContent = truncate(item.overview, 220);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  return container;
}

function renderRow(targetEl, items) {
  targetEl.innerHTML = '';
  if (!items || items.length === 0) {
    const label = document.createElement('p');
    label.className = 'empty-label';
    label.textContent = 'Nothing to show here right now.';
    targetEl.appendChild(label);
    return;
  }
  items.forEach((item) => {
    if (!item.poster_path && !item.backdrop_path) return;
    const posterEl = createPosterElement(item);
    targetEl.appendChild(posterEl);
  });
}

async function initHero() {
  try {
    const data = await fetchJson('/trending/all/week');
    const items = data.results || [];
    if (!items.length) return;
    const heroItem = items[Math.floor(Math.random() * items.length)];

    if (heroItem.backdrop_path) {
      heroSection.style.backgroundImage = `url(${IMG_BASE_ORIGINAL}${heroItem.backdrop_path})`;
    }
    heroTitle.textContent = heroItem.title || heroItem.name || '';
    heroOverview.textContent = truncate(heroItem.overview, 220);

    renderRow(rows.trending, items);
  } catch (error) {
    console.error('Error loading hero/trending:', error);
  }
}

async function loadStandardRows() {
  try {
    const [
      topRated,
      action,
      comedy,
      horror,
      romance,
      documentary,
    ] = await Promise.all([
      fetchJson('/movie/top_rated', { page: 1 }),
      fetchJson('/discover/movie', { with_genres: '28', page: 1 }),
      fetchJson('/discover/movie', { with_genres: '35', page: 1 }),
      fetchJson('/discover/movie', { with_genres: '27', page: 1 }),
      fetchJson('/discover/movie', { with_genres: '10749', page: 1 }),
      fetchJson('/discover/movie', { with_genres: '99', page: 1 }),
    ]);

    renderRow(rows.topRated, topRated.results);
    renderRow(rows.action, action.results);
    renderRow(rows.comedy, comedy.results);
    renderRow(rows.horror, horror.results);
    renderRow(rows.romance, romance.results);
    renderRow(rows.documentary, documentary.results);
  } catch (error) {
    console.error('Error loading rows:', error);
  }
}

let searchTimeout;

async function handleSearch(query) {
  const trimmed = query.trim();
  if (!trimmed) {
    rows.search.innerHTML = '';
    return;
  }

  try {
    const data = await fetchJson('/search/multi', {
      query: trimmed,
      include_adult: 'false',
      page: 1,
    });
    const results = (data.results || []).filter(
      (item) => item.media_type === 'movie' || item.media_type === 'tv'
    );
    renderRow(rows.search, results);
  } catch (error) {
    console.error('Search error:', error);
  }
}

function setupSearch() {
  if (!searchInput) return;
  searchInput.addEventListener('input', (e) => {
    const value = e.target.value;
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => handleSearch(value), 400);
  });
}

async function init() {
  await initHero();
  await loadStandardRows();
  setupSearch();
}

document.addEventListener('DOMContentLoaded', () => {
  init().catch((e) => console.error(e));
});

