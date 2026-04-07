import { useState, useEffect, useCallback } from 'react';
import { fetchTrendingGames, fetchTopRatedGames, searchGames } from '../../services/rawg';
import useDebounce from '../../hooks/useDebounce';
import GameCard from '../../components/GameCard/GameCard';
import Loader   from '../../components/Loader/Loader';
import './Home.css';

const TABS = [
  { key: 'trending',  label: 'Trending'   },
  { key: 'toprated',  label: 'Top Rated'  },
];

const Home = () => {
  const [tab,       setTab]       = useState('trending');
  const [games,     setGames]     = useState([]);
  const [query,     setQuery]     = useState('');
  const [loading,   setLoading]   = useState(true);
  const [page,      setPage]      = useState(1);
  const [hasMore,   setHasMore]   = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const debouncedQuery = useDebounce(query, 450);

  /* Fetch on tab / page change */
  const fetchGames = useCallback(async (currentPage, append = false) => {
    try {
      append ? setLoadingMore(true) : setLoading(true);

      let data;
      if (debouncedQuery.trim()) {
        data = await searchGames(debouncedQuery, currentPage);
      } else if (tab === 'trending') {
        data = await fetchTrendingGames(currentPage);
      } else {
        data = await fetchTopRatedGames(currentPage);
      }

      setGames((prev) => append ? [...prev, ...data.results] : data.results);
      setHasMore(!!data.next);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [tab, debouncedQuery]);

  /* Reset & fetch when tab or search changes */
  useEffect(() => {
    setPage(1);
    setGames([]);
    fetchGames(1, false);
  }, [tab, debouncedQuery]); // eslint-disable-line

  const handleLoadMore = () => {
    const next = page + 1;
    setPage(next);
    fetchGames(next, true);
  };

  return (
    <div className="page-container home-page fade-in">

      {/* Header */}
      <div className="home-header">
        <div className="home-header__text">
          <h1 className="font-display home-title">Discover Games</h1>
          <p className="home-sub">Find your next adventure</p>
        </div>

        {/* Search */}
        <div className="search-wrapper">
          <span className="search-icon">⌕</span>
          <input
            className="search-input"
            type="text"
            placeholder="Search games…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button className="search-clear" onClick={() => setQuery('')}>✕</button>
          )}
        </div>
      </div>

      {/* Tabs — hidden during search */}
      {!debouncedQuery && (
        <div className="home-tabs">
          {TABS.map(({ key, label }) => (
            <button
              key={key}
              className={`home-tab${tab === key ? ' home-tab--active' : ''}`}
              onClick={() => setTab(key)}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {/* Results */}
      {loading ? (
        <Loader text="Loading games…" />
      ) : games.length === 0 ? (
        <div className="home-empty">
          <span>No games found for "{debouncedQuery}"</span>
        </div>
      ) : (
        <>
          <div className="games-grid">
            {games.map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>

          {hasMore && (
            <div className="load-more-wrapper">
              <button
                className="btn-load-more"
                onClick={handleLoadMore}
                disabled={loadingMore}
              >
                {loadingMore ? 'Loading…' : 'Load More'}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Home;
