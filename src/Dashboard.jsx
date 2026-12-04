import { useCallback, useEffect, useState } from 'react';
import { getUsers, logout, pingBackend, SessionExpiredError } from './api';
import { API_BASE_URL } from './config';

function PingCard() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [timeMs, setTimeMs] = useState(null);

  async function handleClick() {
    setLoading(true);
    setError('');
    setResult(null);
    const started = performance.now();
    try {
      setResult(await pingBackend());
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setTimeMs(Math.round(performance.now() - started));
      setLoading(false);
    }
  }

  return (
    <section className="card">
      <h2>Backend connection test</h2>
      <p className="muted">Calls GET /demo/ping and shows the response.</p>
      <button onClick={handleClick} disabled={loading}>
        {loading ? 'Calling…' : 'Ping backend'}
      </button>
      {error && <div className="box error"><strong>Error:</strong> {error}</div>}
      {result && (
        <div className="box ok">
          <p><strong>{result.message}</strong></p>
          <pre>{JSON.stringify(result, null, 2)}</pre>
        </div>
      )}
      {timeMs !== null && <p className="muted">Took {timeMs} ms</p>}
    </section>
  );
}

function UsersCard({ onSessionExpired }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setData(await getUsers());
    } catch (err) {
      if (err instanceof SessionExpiredError) return onSessionExpired(err.message);
      setError(err.message || 'Could not load users');
    } finally {
      setLoading(false);
    }
  }, [onSessionExpired]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <section className="card">
      <div className="row">
        <h2>Users {data && <span className="muted">({data.total})</span>}</h2>
        <button className="secondary" onClick={load} disabled={loading}>
          {loading ? 'Loading…' : 'Refresh'}
        </button>
      </div>
      {error && <div className="box error">{error}</div>}
      {data && data.users.length === 0 && <p className="muted">No users yet.</p>}
      {data && data.users.length > 0 && (
        <table>
          <thead>
            <tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr>
          </thead>
          <tbody>
            {data.users.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td><span className={`tag ${u.role}`}>{u.role}</span></td>
                <td>{new Date(u.createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {data && data.total > data.users.length && (
        <p className="muted">Showing the newest {data.users.length}.</p>
      )}
    </section>
  );
}

export default function Dashboard({ user, onLogout, onSessionExpired }) {
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    await logout();
    onLogout();
  }

  return (
    <main className="page">
      <header className="row">
        <div>
          <h1>Aithon Admin</h1>
          <p className="muted">Backend: {API_BASE_URL}</p>
        </div>
        <div className="user-box">
          <span>{user.name} <span className="muted">({user.email})</span></span>
          <button className="secondary" onClick={handleLogout} disabled={loggingOut}>
            {loggingOut ? 'Logging out…' : 'Logout'}
          </button>
        </div>
      </header>

      <UsersCard onSessionExpired={onSessionExpired} />
      <PingCard />
    </main>
  );
}
