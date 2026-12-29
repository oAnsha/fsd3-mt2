import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getDashboardStats } from '../services/dashboard.service';
import StatusBadge from '../components/StatusBadge';

function Dashboard() {
  const [stats, setStats] = useState({
    totalReports: 0,
    totalLost: 0,
    totalFound: 0,
    totalOpen: 0,
    totalReturned: 0,
    recentReports: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await getDashboardStats();
      setStats({
        totalReports: data.totalReports ?? 0,
        totalLost: data.totalLost ?? 0,
        totalFound: data.totalFound ?? 0,
        totalOpen: data.totalOpen ?? 0,
        totalReturned: data.totalReturned ?? 0,
        recentReports: Array.isArray(data.recentReports) ? data.recentReports : [],
      });
    } catch (err) {
      setError(err.message || 'Failed to load dashboard statistics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const statCards = [
    {
      label: 'Total Item Reports',
      value: stats.totalReports,
      accent: 'stat-navy',
      description: 'All submitted records',
    },
    {
      label: 'Total Lost Items',
      value: stats.totalLost,
      accent: 'stat-rose',
      description: 'Reported missing on campus',
    },
    {
      label: 'Total Found Items',
      value: stats.totalFound,
      accent: 'stat-teal',
      description: 'Turned in or located',
    },
    {
      label: 'Total Open Reports',
      value: stats.totalOpen,
      accent: 'stat-amber',
      description: 'Awaiting claim or return',
    },
    {
      label: 'Total Returned Items',
      value: stats.totalReturned,
      accent: 'stat-emerald',
      description: 'Successfully returned',
    },
  ];

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">
            Live overview of campus lost and found activity synced with MongoDB.
          </p>
        </div>
        <div className="page-header-actions">
          <Link to="/browse" className="btn btn-secondary">
            Browse Items
          </Link>
          <Link to="/report" className="btn btn-primary">
            + Report Item
          </Link>
        </div>
      </div>

      {error && (
        <div className="alert alert-error alert-with-action" role="alert">
          <span>{error}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={fetchDashboard}>
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="loading-state card">
          <div className="spinner" aria-hidden="true" />
          <p>Loading live statistics from the database...</p>
        </div>
      ) : (
        <>
          <section className="stats-grid" aria-label="Portal statistics">
            {statCards.map((card) => (
              <div key={card.label} className={`card stat-card ${card.accent}`}>
                <span className="stat-label">{card.label}</span>
                <span className="stat-value">{card.value}</span>
                <span className="stat-description">{card.description}</span>
              </div>
            ))}
          </section>

          <section className="card section-card">
            <div className="section-header">
              <div>
                <h2 className="section-title">Recent Reports</h2>
                <p className="section-subtitle">
                  Latest lost and found submissions recorded in the portal.
                </p>
              </div>
              <Link to="/browse" className="text-link">
                View all reports &rarr;
              </Link>
            </div>

            {stats.recentReports.length === 0 ? (
              <div className="empty-inline">
                <p>No item reports have been submitted yet.</p>
                <Link to="/report" className="btn btn-primary btn-sm">
                  Submit First Report
                </Link>
              </div>
            ) : (
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Item Name</th>
                      <th>Report Type</th>
                      <th>Category</th>
                      <th>Location</th>
                      <th>Status</th>
                      <th className="text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.recentReports.map((item) => (
                      <tr key={item._id}>
                        <td className="font-medium">
                          <Link to={`/items/${item._id}`} className="table-item-link">
                            {item.itemName}
                          </Link>
                        </td>
                        <td>
                          <span
                            className={`type-badge ${
                              item.reportType === 'Lost' ? 'type-lost' : 'type-found'
                            }`}
                          >
                            {item.reportType}
                          </span>
                        </td>
                        <td>{item.category}</td>
                        <td>{item.location}</td>
                        <td>
                          <StatusBadge status={item.status} />
                        </td>
                        <td className="text-right">
                          <Link to={`/items/${item._id}`} className="text-link">
                            Details
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default Dashboard;
