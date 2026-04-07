import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts';
import { useShelf } from '../../context/ShelfContext';
import { useAuth  } from '../../context/AuthContext';
import Loader       from '../../components/Loader/Loader';
import './Stats.css';

const STATUS_COLORS = {
  playing:   '#7c3aed',
  completed: '#059669',
  wishlist:  '#0891b2',
  dropped:   '#dc2626',
};

const Stats = () => {
  const { user }          = useAuth();
  const { shelf, loading } = useShelf();

  const stats = useMemo(() => {
    if (!shelf.length) return null;

    /* Status distribution */
    const statusCounts = ['playing', 'completed', 'wishlist', 'dropped'].map((s) => ({
      name:  s.charAt(0).toUpperCase() + s.slice(1),
      key:   s,
      value: shelf.filter((g) => g.status === s).length,
    })).filter((s) => s.value > 0);

    /* Genre distribution */
    const genreMap = {};
    shelf.forEach((g) =>
      (g.genres || []).forEach((genre) => {
        genreMap[genre] = (genreMap[genre] || 0) + 1;
      })
    );
    const genreData = Object.entries(genreMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    /* Summary numbers */
    const completed  = shelf.filter((g) => g.status === 'completed').length;
    const avgRating  = shelf.filter((g) => g.rating > 0).reduce((acc, g, _, arr) =>
      acc + g.rating / arr.length, 0
    );
    const topGenre   = genreData[0]?.name ?? '—';

    return { statusCounts, genreData, completed, avgRating, topGenre };
  }, [shelf]);

  if (!user)   return <div className="page-container stats-login"><p>Please <Link to="/login">sign in</Link> to view your stats.</p></div>;
  if (loading) return <Loader text="Crunching numbers…" />;

  if (!shelf.length)
    return (
      <div className="page-container stats-empty fade-in">
        <span className="stats-empty__icon">◉</span>
        <p>No data yet. Add some games to your shelf first!</p>
        <Link to="/" className="btn-discover">Discover Games</Link>
      </div>
    );

  return (
    <div className="page-container stats-page fade-in">
      <div className="stats-header">
        <h1 className="font-display stats-title">My Stats</h1>
        <p className="stats-sub">A look at your gaming history</p>
      </div>

      {/* KPI cards */}
      <div className="kpi-grid">
        <KpiCard icon="◈" label="Total Games"   value={shelf.length}              />
        <KpiCard icon="✓" label="Completed"      value={stats.completed}           />
        <KpiCard icon="★" label="Avg Rating"     value={stats.avgRating > 0 ? stats.avgRating.toFixed(2) : '—'} />
        <KpiCard icon="⬡" label="Top Genre"      value={stats.topGenre}            />
      </div>

      <div className="charts-grid">

        {/* Pie — status */}
        {stats.statusCounts.length > 0 && (
          <div className="chart-card">
            <h2 className="chart-card__title font-display">Status Breakdown</h2>
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={stats.statusCounts}
                  cx="50%" cy="50%"
                  innerRadius={65}
                  outerRadius={100}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {stats.statusCounts.map((entry) => (
                    <Cell key={entry.key} fill={STATUS_COLORS[entry.key]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: 'var(--bg-card-2)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-primary)' }}
                  formatter={(value, name) => [value + ' games', name]}
                />
              </PieChart>
            </ResponsiveContainer>
            {/* Legend */}
            <div className="pie-legend">
              {stats.statusCounts.map((s) => (
                <div key={s.key} className="pie-legend__item">
                  <span className="pie-legend__dot" style={{ background: STATUS_COLORS[s.key] }} />
                  <span>{s.name}</span>
                  <span className="pie-legend__count">{s.value}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Bar — genres */}
        {stats.genreData.length > 0 && (
          <div className="chart-card">
            <h2 className="chart-card__title font-display">Top Genres</h2>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={stats.genreData} layout="vertical" margin={{ left: 0, right: 20, top: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                <XAxis type="number" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis
                  dataKey="name" type="category" width={100}
                  tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                  axisLine={false} tickLine={false}
                />
                <Tooltip
                  contentStyle={{ background: 'var(--bg-card-2)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-primary)' }}
                  formatter={(v) => [v + ' games', 'Count']}
                  cursor={{ fill: 'rgba(109,40,217,0.08)' }}
                />
                <Bar dataKey="count" fill="var(--accent)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Recent activity */}
      <div className="chart-card recent-card">
        <h2 className="chart-card__title font-display">Recently Added</h2>
        <div className="recent-list">
          {[...shelf]
            .sort((a, b) => new Date(b.addedAt) - new Date(a.addedAt))
            .slice(0, 5)
            .map((g) => (
              <Link key={g.id} to={`/game/${g.gameId}`} className="recent-item">
                <img
                  src={g.background_image || 'https://via.placeholder.com/50x28/111827/4b5563?text=?'}
                  alt={g.name}
                  className="recent-item__img"
                />
                <div className="recent-item__info">
                  <span className="recent-item__name">{g.name}</span>
                  <span className="recent-item__date">
                    {new Date(g.addedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>
                <span className={`recent-status recent-status--${g.status}`}>
                  {g.status.charAt(0).toUpperCase() + g.status.slice(1)}
                </span>
              </Link>
            ))}
        </div>
      </div>
    </div>
  );
};

const KpiCard = ({ icon, label, value }) => (
  <div className="kpi-card">
    <span className="kpi-card__icon">{icon}</span>
    <span className="kpi-card__value font-display">{value}</span>
    <span className="kpi-card__label">{label}</span>
  </div>
);

export default Stats;
