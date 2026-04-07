import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchGameDetail, fetchGameScreenshots, fetchGamesByGenre } from '../../services/rawg';
import { useShelf } from '../../context/ShelfContext';
import { useAuth  } from '../../context/AuthContext';
import StatusBadge from '../../components/StatusBadge/StatusBadge';
import GameCard    from '../../components/GameCard/GameCard';
import Loader      from '../../components/Loader/Loader';
import './GameDetail.css';

const STATUSES = [
  { key: 'playing',   icon: '▶', label: 'Playing'   },
  { key: 'completed', icon: '✓', label: 'Completed' },
  { key: 'wishlist',  icon: '◈', label: 'Wishlist'  },
  { key: 'dropped',   icon: '✕', label: 'Dropped'   },
];

const GameDetail = () => {
  const { id }                                         = useParams();
  const { user }                                       = useAuth();
  const { addToShelf, removeFromShelf, getGameStatus } = useShelf();

  const [game,         setGame]         = useState(null);
  const [screenshots,  setScreenshots]  = useState([]);
  const [similarGames, setSimilarGames] = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [activeShot,   setActiveShot]   = useState(null);

  const status = getGameStatus(id);

  useEffect(() => {
    window.scrollTo(0, 0);
    const load = async () => {
      setLoading(true);
      setSimilarGames([]);
      try {
        const [gameData, shotData] = await Promise.all([
          fetchGameDetail(id),
          fetchGameScreenshots(id),
        ]);
        setGame(gameData);
        setScreenshots(shotData.results || []);
        setActiveShot(shotData.results?.[0]?.image ?? null);

        
        if (gameData.genres?.length > 0) {
          try {
            const genreSlug   = gameData.genres[0].slug;
            const similarData = await fetchGamesByGenre(genreSlug, id);
            const filtered    = (similarData.results || [])
              .filter((g) => String(g.id) !== String(id))
              .slice(0, 6);
            setSimilarGames(filtered);
          } catch { /* non-critical */ }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleStatus = async (key) => {
    if (!user) return;
    if (status === key) await removeFromShelf(id);
    else                await addToShelf(game, key);
  };

  if (loading) return <Loader text="Fetching game data…" />;
  if (!game)   return <div className="page-container"><p>Game not found.</p></div>;

  const metacriticClass =
    !game.metacritic ? ''
    : game.metacritic >= 75 ? 'good'
    : game.metacritic >= 50 ? 'ok'
    : 'bad';

  return (
    <div className="detail-page fade-in">
      <div className="detail-hero" style={{ backgroundImage: `url(${game.background_image})` }}>
        <div className="detail-hero__overlay" />
        <div className="detail-hero__content page-container">
          <Link to="/" className="detail-back">← Back</Link>
          <h1 className="detail-title font-display">{game.name}</h1>
          <div className="detail-meta-row">
            {game.metacritic && (
              <span className={`mc-badge mc-badge--${metacriticClass}`}>{game.metacritic} MC</span>
            )}
            {game.rating > 0 && <span className="detail-rating">★ {game.rating.toFixed(1)}</span>}
            {game.released && (
              <span className="detail-released">
                {new Date(game.released).toLocaleDateString('en-US', { year:'numeric', month:'short', day:'numeric' })}
              </span>
            )}
          </div>
          <div className="detail-genres">
            {game.genres?.map((g) => <span key={g.id} className="genre-tag">{g.name}</span>)}
          </div>
        </div>
      </div>

      <div className="page-container detail-body">
        <div className="detail-left">
          {game.description_raw && (
            <section className="detail-section">
              <h2 className="detail-section__title font-display">About</h2>
              <p className="detail-description">
                {game.description_raw.slice(0, 800)}{game.description_raw.length > 800 && '…'}
              </p>
            </section>
          )}

          {screenshots.length > 0 && (
            <section className="detail-section">
              <h2 className="detail-section__title font-display">Screenshots</h2>
              <div className="screenshots-main"><img src={activeShot} alt="Screenshot" /></div>
              <div className="screenshots-thumbs">
                {screenshots.map((s) => (
                  <button
                    key={s.id}
                    className={`thumb-btn${activeShot === s.image ? ' thumb-btn--active' : ''}`}
                    onClick={() => setActiveShot(s.image)}
                  >
                    <img src={s.image} alt="" />
                  </button>
                ))}
              </div>
            </section>
          )}

          {similarGames.length > 0 && (
            <section className="detail-section">
              <h2 className="detail-section__title font-display">
                More {game.genres?.[0]?.name ?? 'Like This'}
              </h2>
              <div className="similar-games-grid">
                {similarGames.map((g) => <GameCard key={g.id} game={g} />)}
              </div>
            </section>
          )}
        </div>

        <aside className="detail-sidebar">
          <div className="detail-panel">
            <h3 className="detail-panel__title font-display">My Status</h3>
            {status && <StatusBadge status={status} className="current-status-badge" />}
            {user ? (
              <div className="status-buttons">
                {STATUSES.map(({ key, icon, label }) => (
                  <button
                    key={key}
                    className={`status-btn status-btn--${key}${status === key ? ' status-btn--active' : ''}`}
                    onClick={() => handleStatus(key)}
                  >
                    <span>{icon}</span> {label}
                    {status === key && <span className="status-btn__check">✓ Active</span>}
                  </button>
                ))}
              </div>
            ) : (
              <p className="detail-login-hint"><Link to="/login">Sign in</Link> to track this game</p>
            )}
          </div>

          <div className="detail-panel">
            <h3 className="detail-panel__title font-display">Details</h3>
            <dl className="detail-dl">
              {game.developers?.length > 0 && (<><dt>Developer</dt><dd>{game.developers.map((d) => d.name).join(', ')}</dd></>)}
              {game.publishers?.length > 0 && (<><dt>Publisher</dt><dd>{game.publishers.map((p) => p.name).join(', ')}</dd></>)}
              {game.playtime > 0           && (<><dt>Avg playtime</dt><dd>{game.playtime}h</dd></>)}
              {game.platforms?.length > 0  && (<><dt>Platforms</dt><dd>{game.platforms.map((p) => p.platform.name).join(', ')}</dd></>)}
            </dl>
          </div>

          {game.esrb_rating && (
            <div className="detail-panel detail-panel--esrb">
              <span className="esrb-rating">{game.esrb_rating.name}</span>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

export default GameDetail;
