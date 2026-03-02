import { useState } from 'react';
import { useAdmin } from './AdminContext';
import { QueuePage } from './pages/QueuePage';
import { ContentPage } from './pages/ContentPage';
import { UsersPage } from './pages/UsersPage';
import { AuditPage } from './pages/AuditPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { AlertsPage } from './pages/AlertsPage';
import { SecurityPage } from './pages/SecurityPage';

type Section =
  | 'queue'
  | 'content'
  | 'users'
  | 'audit'
  | 'analytics'
  | 'alerts'
  | 'security';

export function AdminShell() {
  const { admin, logout } = useAdmin();
  const [section, setSection] = useState<Section>('queue');
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null,
  );

  const showSuccess = (message: string) => setBanner({ type: 'success', message });
  const showError = (message: string) => setBanner({ type: 'error', message });

  return (
    <div className="admin-root">
      <aside className="admin-sidebar" aria-label="Admin navigation">
        <div className="admin-logo">PLXYGROUND Admin</div>
        <nav>
          <button onClick={() => setSection('queue')}>Queue</button>
          <button onClick={() => setSection('content')}>Content</button>
          <button onClick={() => setSection('users')}>Users</button>
          <button onClick={() => setSection('audit')}>Audit</button>
          <button onClick={() => setSection('analytics')}>Analytics</button>
          <button onClick={() => setSection('alerts')}>Live Alerts</button>
          <button onClick={() => setSection('security')}>Admin Security</button>
          <button onClick={logout}>Sign out</button>
        </nav>
      </aside>
      <main className="admin-main">
        <header className="admin-topbar">
          <div className="admin-title">Admin · {section}</div>
          <div className="admin-user">{admin?.email}</div>
        </header>
        {banner && (
          <div className={`banner banner-${banner.type}`} role="status">
            {banner.message}
            <button onClick={() => setBanner(null)} aria-label="Dismiss banner">
              ×
            </button>
          </div>
        )}
        <section className="admin-content">
          {section === 'queue' && <QueuePage onSuccess={showSuccess} onError={showError} />}
          {section === 'content' && <ContentPage onSuccess={showSuccess} onError={showError} />}
          {section === 'users' && <UsersPage onSuccess={showSuccess} onError={showError} />}
          {section === 'audit' && <AuditPage onError={showError} />}
          {section === 'analytics' && <AnalyticsPage onError={showError} />}
          {section === 'alerts' && <AlertsPage onError={showError} />}
          {section === 'security' && <SecurityPage onSuccess={showSuccess} onError={showError} />}
        </section>
      </main>
    </div>
  );
}

