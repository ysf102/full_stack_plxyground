import { useEffect, useState } from 'react';
import { api } from '../api';

interface AnalyticsResponse {
  kpis: {
    totalCreators: number;
    totalBusinesses: number;
    totalContent: number;
    publishedContent: number;
    pendingContent: number;
  };
  lastSevenDays: { day: string; count: number }[];
}

interface Props {
  onError: (msg: string) => void;
}

export function AnalyticsPage({ onError }: Props) {
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/admin/analytics');
      setData(res.data);
    } catch {
      onError('Failed to load analytics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div>
      <h2>Analytics</h2>
      <p>This view shows real KPIs derived from the database. Chart is rendered as simple mock bars.</p>
      <button onClick={load} disabled={loading}>
        Refresh
      </button>
      {loading || !data ? (
        <div>Loading...</div>
      ) : (
        <>
          <div className="kpi-grid">
            <div className="kpi-card">
              <div className="kpi-label">Creators</div>
              <div className="kpi-value">{data.kpis.totalCreators}</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Businesses</div>
              <div className="kpi-value">{data.kpis.totalBusinesses}</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Total content</div>
              <div className="kpi-value">{data.kpis.totalContent}</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Published</div>
              <div className="kpi-value">{data.kpis.publishedContent}</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Pending</div>
              <div className="kpi-value">{data.kpis.pendingContent}</div>
            </div>
          </div>
          <div className="chart">
            {data.lastSevenDays.map((d) => (
              <div key={d.day} className="chart-row">
                <span className="chart-label">{d.day}</span>
                <span className="chart-bar" style={{ width: `${d.count * 20}px` }}>
                  {d.count}
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

