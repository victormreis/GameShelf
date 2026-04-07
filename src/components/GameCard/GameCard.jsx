import { Link } from 'react-router-dom';
import { useShelf } from '../../context/ShelfContext';
import { useAuth }  from '../../context/AuthContext';
import StatusBadge  from '../StatusBadge/StatusBadge';
import './GameCard.css';

const STATUSES = [
  { key: 'playing',   icon: '▶', title: 'Playing'   },
  { key: 'completed', icon: '✓', title: 'Completed' },
  { key: 'wishlist',  icon: '◈', title: 'Wishlist'  },
  { key: 'dropped',   icon: '✕', title: 'Dropped'   },
];

const GameCard = ({ game }) => {
  const { user }                                = useAuth();
  const { addToShelf, removeFromShelf, getGameStatus } = useShelf();
  const status                                  = getGameStatus(game.id);

  const handleStatus = async (e, key) => {
    e.preventDefault();
    e.stopPropagation();
    if (status === key) await removeFromShelf(game.id);
    else                await addToShelf(game, key);
  };

  const metacriticClass =
    !game.metacritic ? ''
    : game.metacritic >= 75 ? 'good'
    : game.metacritic >= 50 ? 'ok'
    : 'bad';

  return (
    <Link to={`/game/${game.id}`} className="game-card">

      {/* Cover */}
      <div className="game-card__cover">
        <img
          src={game.background_image || 'https://via.placeholder.com/400x225/111827/4b5563?text=No+Image'}
          alt={game.name}
          loading="lazy"
        />

        {/* Overlay — metacritic + status badge */}
        <div className="game-card__overlay-top">
          {game.metacritic && (
            <span className={`mc-badge mc-badge--${metacriticClass}`}>{game.metacritic}</span>
          )}
        </div>

        {status && (
          <div className="game-card__overlay-bottom">
            <StatusBadge status={status} />
          </div>
        )}

        {/* Hover gradient */}
        <div className="game-card__hover-gradient" />
      </div>

      {/* Info */}
      <div className="game-card__info">
        <h3 className="game-card__title">{game.name}</h3>

        <div className="game-card__meta">
          {game.genres?.slice(0, 2).map((g) => (
            <span key={g.id} className="genre-tag">{g.name}</span>
          ))}
          {game.rating > 0 && (
            <span className="game-rating">★ {game.rating.toFixed(1)}</span>
          )}
        </div>

        {/* Quick-add status buttons — only for logged-in users */}
        {user && (
          <div className="game-card__actions">
            {STATUSES.map(({ key, icon, title }) => (
              <button
                key={key}
                className={`action-btn${status === key ? ` action-btn--active action-btn--${key}` : ''}`}
                onClick={(e) => handleStatus(e, key)}
                title={title}
              >
                {icon}
              </button>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
};

export default GameCard;
