import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useShelf } from '../../context/ShelfContext';
import { useAuth  } from '../../context/AuthContext';
import StatusBadge  from '../../components/StatusBadge/StatusBadge';
import Loader       from '../../components/Loader/Loader';
import './Shelf.css';

const FILTER_TABS = [
  { key: 'all',       label: 'All'       },
  { key: 'playing',   label: 'Playing'   },
  { key: 'completed', label: 'Completed' },
  { key: 'wishlist',  label: 'Wishlist'  },
  { key: 'dropped',   label: 'Dropped'   },
];

const SORT_OPTIONS = [
  { value: 'addedAt_desc', label: 'Recently Added' },
  { value: 'addedAt_asc',  label: 'Oldest First'   },
  { value: 'name_asc',     label: 'Name A–Z'        },
  { value: 'name_desc',    label: 'Name Z–A'        },
  { value: 'rating_desc',  label: 'Highest Rated'  },
];

const Shelf = () => {
  const { user }                           = useAuth();
  const { shelf, loading, removeFromShelf, updateStatus } = useShelf();
  const [filter, setFilter]                = useState('all');
  const [sort,   setSort]                  = useState('addedAt_desc');
  const [search, setSearch]                = useState('');

  const filtered = useMemo(() => {
    let list = shelf;

    if (filter !== 'all') list = list.filter((g) => g.status === filter);
    if (search.trim())    list = list.filter((g) => g.name.toLowerCase().includes(search.toLowerCase()));

    const [field, dir] = sort.split('_');
    list = [...list].sort((a, b) => {
      const aVal = field === 'addedAt' ? new Date(a.addedAt) : a[field];
      const bVal = field === 'addedAt' ? new Date(b.addedAt) : b[field];
      if (aVal < bVal) return dir === 'asc' ? -1 : 1;
      if (aVal > bVal) return dir === 'asc' ? 1  : -1;
      return 0;
    });

    return list;
  }, [shelf, filter, sort, search]);

  const counts = useMemo(() =>
    FILTER_TABS.reduce((acc, t) => {
      acc[t.key] = t.key === 'all' ? shelf.length : shelf.filter((g) => g.status === t.key).length;
      return acc;
    }, {}),
  [shelf]);

  if (!user)    return <div className="page-container shelf-login"><p>Please <Link to="/login">sign in</Link> to view your shelf.</p></div>;
  if (loading)  return <Loader text="Loading your shelf…" />;

  return (
    <div className="page-container shelf-page fade-in">

      <div className="shelf-header">
        <div>
          <h1 className="font-display shelf-title">My Shelf</h1>
          <p className="shelf-sub">{shelf.length} game{shelf.length !== 1 ? 's' : ''} tracked</p>
        </div>

        {/* Search + sort */}
        <div className="shelf-controls">
          <input
            className="shelf-search"
            placeholder="Filter by name…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="shelf-sort"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="shelf-tabs">
        {FILTER_TABS.map(({ key, label }) => (
          <button
            key={key}
            className={`shelf-tab${filter === key ? ` shelf-tab--active shelf-tab--${key}` : ''}`}
            onClick={() => setFilter(key)}
          >
            {label}
            <span className="shelf-tab__count">{counts[key]}</span>
          </button>
        ))}
      </div>

      {/* Empty state */}
      {filtered.length === 0 ? (
        <div className="shelf-empty">
          <span className="shelf-empty__icon">◈</span>
          <p>{shelf.length === 0 ? 'Your shelf is empty. Start discovering games!' : 'No games match this filter.'}</p>
          {shelf.length === 0 && <Link to="/" className="btn-discover">Discover Games</Link>}
        </div>
      ) : (
        <div className="shelf-list">
          {filtered.map((game) => (
            <ShelfRow
              key={game.id}
              game={game}
              onRemove={removeFromShelf}
              onStatusChange={updateStatus}
            />
          ))}
        </div>
      )}
    </div>
  );
};

/* ── Shelf Row ─────────────────────────────────────────── */
const STATUSES = ['playing', 'completed', 'wishlist', 'dropped'];

const ShelfRow = ({ game, onRemove, onStatusChange }) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="shelf-row">
      <Link to={`/game/${game.gameId}`} className="shelf-row__cover">
        <img
          src={game.background_image || 'https://via.placeholder.com/80x45/111827/4b5563?text=?'}
          alt={game.name}
        />
      </Link>

      <div className="shelf-row__info">
        <Link to={`/game/${game.gameId}`} className="shelf-row__name font-display">
          {game.name}
        </Link>
        <div className="shelf-row__meta">
          {game.genres?.slice(0, 3).map((g) => (
            <span key={g} className="genre-tag">{g}</span>
          ))}
          {game.rating > 0 && <span className="game-rating">★ {Number(game.rating).toFixed(1)}</span>}
        </div>
      </div>

      <div className="shelf-row__right">
        <StatusBadge status={game.status} />

        {/* Status change dropdown */}
        <div className="shelf-row__menu-wrapper">
          <button className="shelf-row__menu-btn" onClick={() => setOpen((o) => !o)} title="Change status">⋯</button>
          {open && (
            <div className="shelf-row__menu">
              {STATUSES.map((s) => (
                <button
                  key={s}
                  className={`shelf-row__menu-item${game.status === s ? ' active' : ''}`}
                  onClick={() => { onStatusChange(game.gameId, s); setOpen(false); }}
                >
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </button>
              ))}
              <div className="shelf-row__menu-divider" />
              <button
                className="shelf-row__menu-item shelf-row__menu-item--danger"
                onClick={() => { onRemove(game.gameId); setOpen(false); }}
              >
                Remove
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Shelf;
