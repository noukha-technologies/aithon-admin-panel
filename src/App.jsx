import { useState } from 'react';
import { pingBackend } from './api';
import { API_BASE_URL } from './config';

export default function App() {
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
      // "Failed to fetch" usually means CORS blocked the call or the server is down.
      setError(err.message || 'Something went wrong');
    } finally {
      setTimeMs(Math.round(performance.now() - started));
      setLoading(false);
    }
  }

  return (
    <main className="page">
      <header>
        <h1>Aithon Admin</h1>
        <p className="muted">Backend: {API_BASE_URL}</p>
      </header>

      <section className="card">
        <h2>Backend connection test</h2>
        <p className="muted">Calls GET /demo/ping and shows the response.</p>
        <button onClick={handleClick} disabled={loading}>
          {loading ? 'Calling…' : 'Ping backend'}
        </button>

        {error && (
          <div className="box error">
            <strong>Error:</strong> {error}
          </div>
        )}

        {result && (
          <div className="box ok">
            <p>
              <strong>{result.message}</strong>
            </p>
            <pre>{JSON.stringify(result, null, 2)}</pre>
          </div>
        )}

        {timeMs !== null && <p className="muted">Took {timeMs} ms</p>}
      </section>
    </main>
  );
}
