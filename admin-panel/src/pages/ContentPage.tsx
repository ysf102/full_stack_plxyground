import { useEffect, useState } from 'react';
import { api } from '../api';

interface ContentItem {
  id: number;
  title: string;
  body: string;
  media_url: string;
  content_type: string;
  creator_name: string;
  is_published: number;
  created_at: string;
}

interface Props {
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
}

export function ContentPage({ onSuccess, onError }: Props) {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/admin/content', { params: { limit: 2000 } });
      setItems(res.data.items);
    } catch {
      onError('Failed to load content.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id: number, isPublished: boolean) => {
    try {
      await api.put(`/api/admin/content/${id}`, { is_published: isPublished ? 1 : 0 });
      onSuccess(isPublished ? 'Content published.' : 'Content unpublished.');
      await load();
    } catch {
      onError('Failed to update content status.');
    }
  };

  const remove = async (id: number) => {
    try {
      await api.delete(`/api/admin/content/${id}`);
      onSuccess('Content deleted.');
      await load();
    } catch {
      onError('Failed to delete content.');
    }
  };

  return (
    <div>
      <h2>Content</h2>
      <button onClick={load} disabled={loading}>
        Refresh
      </button>
      {loading ? (
        <div>Loading...</div>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Creator</th>
              <th>Type</th>
              <th>Status</th>
              <th>Created</th>
              <th>Body</th>
              <th>Media</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>{item.title}</td>
                <td>{item.creator_name}</td>
                <td>{item.content_type}</td>
                <td>{item.is_published ? 'Published' : 'Pending'}</td>
                <td>{new Date(item.created_at).toLocaleString()}</td>
                <td>
                  <pre className="body-pre">{item.body}</pre>
                </td>
                <td>
                  <a href={item.media_url} target="_blank" rel="noreferrer">
                    Open
                  </a>
                </td>
                <td>
                  <button onClick={() => updateStatus(item.id, true)}>Publish</button>
                  <button onClick={() => updateStatus(item.id, false)}>Unpublish</button>
                  <button onClick={() => remove(item.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

