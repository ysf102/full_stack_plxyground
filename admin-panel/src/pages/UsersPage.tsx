import { useEffect, useState } from 'react';
import { api } from '../api';

interface UserItem {
  id: number;
  name: string;
  role: string;
  bio: string;
  location: string;
  profile_slug: string;
  is_active: number;
  email: string;
  is_approved: number;
}

interface Props {
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
}

export function UsersPage({ onSuccess, onError }: Props) {
  const [items, setItems] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/admin/users', { params: { limit: 2000 } });
      setItems(res.data.items);
    } catch {
      onError('Failed to load users.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const suspend = async (id: number) => {
    try {
      await api.post(`/api/admin/users/${id}/suspend`, { reason: 'Admin action' });
      onSuccess('User suspended.');
      await load();
    } catch {
      onError('Failed to suspend user.');
    }
  };

  const changeRole = async (id: number, role: 'CREATOR' | 'BUSINESS') => {
    try {
      await api.post(`/api/admin/users/${id}/role`, { role });
      onSuccess('User role updated.');
      await load();
    } catch {
      onError('Failed to update role.');
    }
  };

  const toggleVerify = async (id: number) => {
    try {
      await api.post(`/api/admin/users/${id}/email-verify`, {});
      onSuccess('Verification toggled.');
      await load();
    } catch {
      onError('Failed to toggle verification.');
    }
  };

  const resetPassword = async (email: string) => {
    try {
      await api.post('/api/admin/users/reset-password', { email, reason: 'Admin-initiated reset' });
      onSuccess('Password reset triggered (stubbed in dev).');
    } catch {
      onError('Failed to reset password.');
    }
  };

  return (
    <div>
      <h2>Users</h2>
      <button onClick={load} disabled={loading}>
        Refresh
      </button>
      {loading ? (
        <div>Loading...</div>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Verified</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{u.role}</td>
                <td>{u.is_active ? 'Active' : 'Suspended'}</td>
                <td>{u.is_approved ? 'Verified' : 'Unverified'}</td>
                <td>
                  {u.is_active ? (
                    <button onClick={() => suspend(u.id)}>Suspend</button>
                  ) : (
                    <span>Suspended (reactivation not yet implemented)</span>
                  )}
                  <button onClick={() => changeRole(u.id, u.role === 'CREATOR' ? 'BUSINESS' : 'CREATOR')}>
                    Set {u.role === 'CREATOR' ? 'Business' : 'Creator'}
                  </button>
                  <button onClick={() => toggleVerify(u.id)}>
                    {u.is_approved ? 'Unverify' : 'Verify'}
                  </button>
                  <button onClick={() => resetPassword(u.email)}>Reset password</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

