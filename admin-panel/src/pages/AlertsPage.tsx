import { useEffect, useState } from 'react';
import { api } from '../api';

interface AlertsResponse {
  source: string;
  content: { id: number; title: string; created_at: string }[];
  users: { id: number; name: string; created_at: string }[];
}

interface Props {
  onError: (msg: string) => void;
}

export function AlertsPage({ onError }: Props) {
  const [data, setData] = useState<AlertsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/admin/alerts');
      setData(res.data);
    } catch {
      onError('Failed to load live alerts.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div>
      <h2>Live alerts</h2>
      <p>Showing recent new content and new users, derived from the database (source: {data?.source || 'real'}).</p>
      <button onClick={load} disabled={loading}>
        Refresh
      </button>
      {loading || !data ? (
        <div>Loading...</div>
      ) : (
        <div className="alerts-grid">
          <div>
            <h3>Recent content</h3>
            <ul>
              {data.content.map((c) => (
                <li key={c.id}>
                  {c.title} · {new Date(c.created_at).toLocaleString()}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3>Recent users</h3>
            <ul>
              {data.users.map((u) => (
                <li key={u.id}>
                  {u.name} · {new Date(u.created_at).toLocaleString()}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

