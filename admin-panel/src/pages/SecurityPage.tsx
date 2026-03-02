import { FormEvent, useState } from 'react';
import { api } from '../api';

interface Props {
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
}

export function SecurityPage({ onSuccess, onError }: Props) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/api/admin/security/password', {
        currentPassword,
        newPassword,
      });
      onSuccess('Admin password updated. You may need to sign in again next time.');
      setCurrentPassword('');
      setNewPassword('');
    } catch {
      onError('Failed to update admin password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>Admin security</h2>
      <form onSubmit={onSubmit} className="form-vertical">
        <label>
          Current password
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
          />
        </label>
        <label>
          New password
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            minLength={8}
          />
        </label>
        <button type="submit" disabled={loading}>
          {loading ? 'Updating...' : 'Update password'}
        </button>
      </form>
    </div>
  );
}

