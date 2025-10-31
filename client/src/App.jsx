import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';

const api = axios.create({ withCredentials: true });

function Login() {
  return (
    <div className="login-buttons">
      <a href="/auth/google"><button className="btn btn-primary">Login with Google</button></a>
      <a href="/auth/github"><button className="btn">Login with GitHub</button></a>
    </div>
  );
}

function Hero() {
  return (
    <section className="hero">
      <h1 className="hero-title">Find the perfect image in seconds</h1>
      <p className="hero-subtitle">Search high‑quality photos from Unsplash. Sign in to save your history, track top searches, and curate selections effortlessly.</p>
      <div className="cta-row">
        <a href="/auth/google"><button className="btn btn-primary">Get Started</button></a>
        <a href="/auth/github"><button className="btn">Continue with GitHub</button></a>
      </div>
      <div className="features">
        <div className="feature">Powerful search with instant results</div>
        <div className="feature">Track your recent and top searches</div>
        <div className="feature">Select and organize favorite images</div>
      </div>
    </section>
  );
}

function TopSearchesBanner({ refreshKey = 0 }) {
  const [top, setTop] = useState([]);
  useEffect(() => {
    api.get('/api/top-searches').then((res) => setTop(res.data.top || res.data || [])).catch(() => setTop([]));
  }, [refreshKey]);
  if (!top.length) return null;
  return (
    <div className="top-banner">
      <strong>Top searches:</strong>{' '}
      {top.map((t, i) => (
        <span key={t.term} className="top-item">
          {i + 1}. {t.term} ({t.count})
        </span>
      ))}
    </div>
  );
}

function History() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    api
      .get('/api/history')
      .then((res) => setItems(res.data.items || []))
      .catch(() => setItems([]));
  }, []);
  if (!items.length) return null;
  return (
    <div className="section">
      <h3>Your Recent Searches</h3>
      <ul>
        {items.map((it) => (
          <li key={it._id}>
            {it.term} — {new Date(it.timestamp).toLocaleString()}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Search({ onSearched }) {
  const [term, setTerm] = useState('');
  const [results, setResults] = useState([]);
  const [count, setCount] = useState(0);
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const selectedCount = selectedIds.size;

  const gridTemplate = useMemo(() => ({ display: 'grid' }), []);

  const onToggle = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setSelectedIds(new Set());
    const res = await api.post('/api/search', { term }).catch((err) => {
      if (err?.response?.status === 401) {
        alert('Please log in to search.');
      }
      return { data: { items: [], count: 0 } };
    });
    setResults(res.data.items || []);
    setCount(res.data.count || 0);
    try { onSearched && onSearched(); } catch {}
  };

  return (
    <div>
      <form onSubmit={onSubmit} className="form">
        <input
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          placeholder="Search Unsplash images..."
          className="input"
        />
        <button type="submit" className="btn btn-primary">Search</button>
      </form>

      {count > 0 && (
        <div className="meta">
          You searched for "{term}" — {count} results.
        </div>
      )}
      {results.length > 0 && (
        <div className="selected-info"><strong>Selected:</strong> {selectedCount} images</div>
      )}

      <div className="grid" style={gridTemplate}>
        {results.map((img) => (
          <div key={img.id} className="card">
            <img
              src={img.thumb}
              alt={img.description}
              loading="lazy"
              decoding="async"
              fetchpriority="low"
              draggable={false}
              onError={(e) => {
                const el = e.currentTarget;
                el.onerror = null;
                el.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><rect width="100%" height="100%" fill="%2312172a"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="Inter,Arial" font-size="16" fill="%23a5b4d6">Image unavailable</text></svg>';
              }}
            />
            <label className="card-select">
              <input
                type="checkbox"
                checked={selectedIds.has(img.id)}
                onChange={() => onToggle(img.id)}
              />
              <span>Select</span>
            </label>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [auth, setAuth] = useState({ authenticated: false, user: null });
  const [refreshKey, setRefreshKey] = useState(0);
  useEffect(() => {
    api.get('/auth/me').then((res) => setAuth(res.data)).catch(() => setAuth({ authenticated: false }));
  }, []);

  const onLogout = async () => {
    await api.post('/auth/logout');
    window.location.reload();
  };

  return (
    <div className="container">
      <header className="header">
        <h2 className="brand">MERN Unsplash Search</h2>
        <div className="userbar">
          {auth.authenticated ? (
            <>
              {auth.user?.avatarUrl && (
                <img src={auth.user.avatarUrl} alt="avatar" className="avatar" />
              )}
              <span>{auth.user?.name}</span>
              <button className="btn" onClick={onLogout}>Logout</button>
            </>
          ) : (
            <Login />
          )}
        </div>
      </header>

      <TopSearchesBanner refreshKey={refreshKey} />

      {auth.authenticated ? (
        <>
          <Search onSearched={() => setRefreshKey((k) => k + 1)} />
          <History />
        </>
      ) : (
        <>
          <Hero />
        </>
      )}

      <footer className="footer">
        <span>© {new Date().getFullYear()} MERN Unsplash Search</span>
        <span>Built for learning MERN + OAuth</span>
      </footer>
    </div>
  );
}
