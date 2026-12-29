import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';

function formatDate(dateString) {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return 'N/A';
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function ItemList({ items, onDeleteRequest, emptyMessage }) {
  if (!items || items.length === 0) {
    return (
      <div className="card empty-state">
        <div className="empty-state-icon" aria-hidden="true">
          <svg
            width="40"
            height="40"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </div>
        <h3>No Item Reports Found</h3>
        <p>
          {emptyMessage ||
            'There are no matching lost or found reports right now. Try adjusting your filters or submit a new report.'}
        </p>
        <Link to="/report" className="btn btn-primary">
          + Report an Item
        </Link>
      </div>
    );
  }

  return (
    <div className="items-grid">
      {items.map((item) => (
        <article key={item._id} className="card item-card">
          <div className="item-card-header">
            <span
              className={`type-badge ${
                item.reportType === 'Lost' ? 'type-lost' : 'type-found'
              }`}
            >
              {item.reportType}
            </span>
            <StatusBadge status={item.status} />
          </div>

          <h3 className="item-card-title">{item.itemName}</h3>
          <p className="item-card-description">{item.description}</p>

          <dl className="item-meta">
            <div>
              <dt>Category</dt>
              <dd>{item.category}</dd>
            </div>
            <div>
              <dt>Location</dt>
              <dd>{item.location}</dd>
            </div>
            <div>
              <dt>Report Date</dt>
              <dd>{formatDate(item.reportDate)}</dd>
            </div>
            <div>
              <dt>Reported By</dt>
              <dd>{item.studentName}</dd>
            </div>
          </dl>

          <div className="item-card-actions">
            <Link to={`/items/${item._id}`} className="btn btn-primary btn-sm">
              View Details
            </Link>
            <button
              type="button"
              className="btn btn-danger-outline btn-sm"
              onClick={() => onDeleteRequest(item)}
            >
              Delete
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}

export default ItemList;
