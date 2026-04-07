import './StatusBadge.css';

const CONFIG = {
  playing:   { icon: '▶', label: 'Playing'   },
  completed: { icon: '✓', label: 'Completed' },
  wishlist:  { icon: '◈', label: 'Wishlist'  },
  dropped:   { icon: '✕', label: 'Dropped'   },
};

const StatusBadge = ({ status, className = '' }) => {
  const cfg = CONFIG[status];
  if (!cfg) return null;

  return (
    <span className={`status-badge status-badge--${status} ${className}`}>
      <span className="status-badge__icon">{cfg.icon}</span>
      {cfg.label}
    </span>
  );
};

export default StatusBadge;
