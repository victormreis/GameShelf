const API_KEY  = import.meta.env.VITE_RAWG_API_KEY;
const BASE_URL = 'https://api.rawg.io/api';

const get = async (path) => {
  const separator = path.includes('?') ? '&' : '?';
  const res  = await fetch(`${BASE_URL}${path}${separator}key=${API_KEY}`);
  if (!res.ok) throw new Error(`RAWG error: ${res.status}`);
  return res.json();
};

/** Trending — recently added games */
export const fetchTrendingGames = (page = 1) =>
  get(`/games?ordering=-added&page_size=20&page=${page}`);

/** Top rated by Metacritic */
export const fetchTopRatedGames = (page = 1) =>
  get(`/games?ordering=-metacritic&page_size=20&page=${page}&metacritic=70,100`);

/** Full-text search */
export const searchGames = (query, page = 1) =>
  get(`/games?search=${encodeURIComponent(query)}&page_size=20&page=${page}&search_precise=true`);

/** Single game detail */
export const fetchGameDetail = (id) =>
  get(`/games/${id}`);

/** Game screenshots */
export const fetchGameScreenshots = (id) =>
  get(`/games/${id}/screenshots?page_size=8`);

/** Games by genre (used in detail page "More like this") */
export const fetchGamesByGenre = (genreSlug, excludeId) =>
  get(`/games?genres=${genreSlug}&ordering=-rating&page_size=6&exclude_collection=${excludeId}`);
