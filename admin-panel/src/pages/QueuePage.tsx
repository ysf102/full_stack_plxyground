import { useEffect, useState } from 'react';
import { api } from '../api';

interface QueueItem {
  id: number;
  type: string;
  status: string;
  title_or_name: string;
  submitted_by: string;
  report_count: number;
  assigned_admin: string | null;
  entity_id: number;
  created_at: string;
}

interface Props {
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
}

export function QueuePage({ onSuccess, onError }: Props) {
  const [items, setItems] = useState<QueueItem[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [bulkId, setBulkId] = useState<number | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/admin/queue', { params: { limit: 100 } });
      setItems(res.data.items);
      setSelected([]);
    } catch {
      onError('Failed to load moderation queue.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggle = (id: number) => {
    setSelected((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  };

  const bulk = async (action: 'APPROVE' | 'REJECT' | 'DELETE' | 'ASSIGN') => {
    if (selected.length === 0) return;
    try {
      const res = await api.post('/api/admin/queue/bulk-action', {
        action,
        ids: selected,
      });
      setBulkId(res.data.bulk_action_id);
      onSuccess(`Bulk ${action.toLowerCase()} submitted.`);
      await load();
    } catch {
      onError('Bulk action failed.');
    }
  };

  const undo = async () => {
    if (!bulkId) return;
    try {
      await api.post('/api/admin/queue/bulk-action/undo', { bulk_action_id: bulkId });
      onSuccess('Bulk action undone.');
      setBulkId(null);
      await load();
    } catch {
      onError('Undo failed.');
    }
  };

  return (
    <div>
      <h2>Moderation queue</h2>
      <div className="toolbar">
        <button disabled={selected.length === 0 || loading} onClick={() => bulk('APPROVE')}>
          Approve
        </button>
        <button disabled={selected.length === 0 || loading} onClick={() => bulk('REJECT')}>
          Reject
        </button>
        <button disabled={selected.length === 0 || loading} onClick={() => bulk('DELETE')}>
          Delete
        </button>
        <button disabled={!bulkId} onClick={undo}>
          Undo last bulk
        </button>
        <button onClick={load} disabled={loading}>
          Refresh
        </button>
      </div>
      {loading ? (
        <div>Loading...</div>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>
                <span aria-label="select column">Select</span>
              </th>
              <th>Type</th>
              <th>Status</th>
              <th>Title/Name</th>
              <th>Submitted by</th>
              <th>Reports</th>
              <th>Assigned admin</th>
              <th>Created at</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>
                  <input
                    aria-label={`select row ${item.id}`}
                    type="checkbox"
                    checked={selected.includes(item.id)}
                    onChange={() => toggle(item.id)}
                  />
                </td>
                <td>{item.type}</td>
                <td>{item.status}</td>
                <td>{item.title_or_name}</td>
                <td>{item.submitted_by}</td>
                <td>{item.report_count}</td>
                <td>{item.assigned_admin || '-'}</td>
                <td>{new Date(item.created_at).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

