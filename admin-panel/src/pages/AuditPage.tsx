import { useEffect, useState } from 'react';
import { api } from '../api';

interface AuditItem {
  id: number;
  action_type: string;
  actor: string;
  target: string;
  before_snapshot: string | null;
  after_snapshot: string | null;
  reason: string | null;
  metadata: string | null;
  created_at: string;
}

interface Props {
  onError: (msg: string) => void;
}

export function AuditPage({ onError }: Props) {
  const [items, setItems] = useState<AuditItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/admin/audit', { params: { limit: 200 } });
      setItems(res.data.items);
    } catch {
      onError('Failed to load audit log.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const exportLog = () => {
    window.open(`${(api.defaults.baseURL || '').replace(/\/+$/, '')}/api/admin/audit/export`, '_blank');
  };

  return (
    <div>
      <h2>Audit log</h2>
      <button onClick={load} disabled={loading}>
        Refresh
      </button>
      <button onClick={exportLog}>Export JSON</button>
      {loading ? (
        <div>Loading...</div>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Time</th>
              <th>Actor</th>
              <th>Action</th>
              <th>Target</th>
              <th>Before</th>
              <th>After</th>
              <th>Reason</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>{new Date(item.created_at).toLocaleString()}</td>
                <td>{item.actor}</td>
                <td>{item.action_type}</td>
                <td>{item.target}</td>
                <td>
                  <pre className="body-pre">
                    {item.before_snapshot ? JSON.stringify(JSON.parse(item.before_snapshot), null, 2) : ''}
                  </pre>
                </td>
                <td>
                  <pre className="body-pre">
                    {item.after_snapshot ? JSON.stringify(JSON.parse(item.after_snapshot), null, 2) : ''}
                  </pre>
                </td>
                <td>{item.reason}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

