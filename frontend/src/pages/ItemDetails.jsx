import { useEffect, useState, useCallback } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { getItemById, updateItem, deleteItem } from '../services/item.service';
import StatusBadge from '../components/StatusBadge';
import ConfirmModal from '../components/ConfirmModal';

const STATUS_OPTIONS = ['Open', 'Claimed', 'Returned'];

function formatDate(dateString) {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return 'N/A';
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

function formatDateTime(dateString) {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return 'N/A';
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function ItemDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [item, setItem] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState('Open');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [updating, setUpdating] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchItem = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await getItemById(id);
      setItem(data);
      setSelectedStatus(data.status || 'Open');
    } catch (err) {
      setError(err.message || 'Failed to load item details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchItem();
  }, [fetchItem]);

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    if (!item) return;

    try {
      setUpdating(true);
      setStatusMessage(null);
      const updated = await updateItem(item._id, { status: selectedStatus });
      setItem(updated);
      setSelectedStatus(updated.status);
      setStatusMessage({
        type: 'success',
        text: `Item status successfully updated to "${updated.status}".`,
      });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err.message || 'Failed to update item status.',
      });
    } finally {
      setUpdating(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!item) return;

    try {
      setDeleting(true);
      await deleteItem(item._id);
      setShowDeleteModal(false);
      navigate('/browse', { replace: true });
    } catch (err) {
      setShowDeleteModal(false);
      setStatusMessage({
        type: 'error',
        text: err.message || 'Failed to delete item report.',
      });
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="page">
        <div className="loading-state card">
          <div className="spinner" aria-hidden="true" />
          <p>Loading item report details...</p>
        </div>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="page">
        <div className="page-header">
          <h1 className="page-title">Item Details</h1>
          <Link to="/browse" className="btn btn-secondary">
            &larr; Back to Browse
          </Link>
        </div>
        <div className="alert alert-error" role="alert">
          {error || 'The requested item report could not be found.'}
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <Link to="/browse" className="back-link">
            &larr; Back to Browse Items
          </Link>
          <div className="details-title-row">
            <h1 className="page-title">{item.itemName}</h1>
            <span
              className={`type-badge ${
                item.reportType === 'Lost' ? 'type-lost' : 'type-found'
              }`}
            >
              {item.reportType}
            </span>
            <StatusBadge status={item.status} />
          </div>
          <p className="page-subtitle">
            Report ID: <code>{item._id}</code>
          </p>
        </div>
        <div className="page-header-actions">
          <button
            type="button"
            className="btn btn-danger-outline"
            onClick={() => setShowDeleteModal(true)}
          >
            Delete Report
          </button>
        </div>
      </div>

      {statusMessage && (
        <div
          className={`alert ${
            statusMessage.type === 'success' ? 'alert-success' : 'alert-error'
          } alert-with-action`}
          role="status"
        >
          <span>{statusMessage.text}</span>
          <button
            type="button"
            className="alert-dismiss"
            onClick={() => setStatusMessage(null)}
            aria-label="Dismiss message"
          >
            &times;
          </button>
        </div>
      )}

      <div className="details-layout">
        <section className="card details-main">
          <h2 className="section-title">Item Description</h2>
          <p className="details-description">{item.description}</p>

          <hr className="divider" />

          <h2 className="section-title">Report Information</h2>
          <dl className="details-grid">
            <div>
              <dt>Report Type</dt>
              <dd>{item.reportType}</dd>
            </div>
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
              <dt>Current Status</dt>
              <dd>
                <StatusBadge status={item.status} />
              </dd>
            </div>
            <div>
              <dt>Last Updated</dt>
              <dd>{formatDateTime(item.updatedAt)}</dd>
            </div>
          </dl>

          <hr className="divider" />

          <h2 className="section-title">Reporter Contact Information</h2>
          <dl className="details-grid">
            <div>
              <dt>Student Name</dt>
              <dd>{item.studentName}</dd>
            </div>
            <div>
              <dt>Roll Number</dt>
              <dd>{item.rollNumber}</dd>
            </div>
            <div className="details-span-full">
              <dt>Contact Email</dt>
              <dd>
                <a href={`mailto:${item.contactEmail}`} className="text-link">
                  {item.contactEmail}
                </a>
              </dd>
            </div>
          </dl>
        </section>

        <aside className="card details-sidebar">
          <h2 className="section-title">Status Management</h2>
          <p className="section-subtitle">
            Update the resolution status of this item report. Changes are saved directly to MongoDB.
          </p>

          <div className="current-status-box">
            <span className="current-status-label">Current Status</span>
            <StatusBadge status={item.status} />
          </div>

          <form onSubmit={handleStatusUpdate} className="status-form">
            <div className="form-group">
              <label htmlFor="statusSelect">Select New Status</label>
              <select
                id="statusSelect"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
              >
                {STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={updating || selectedStatus === item.status}
            >
              {updating ? 'Updating Status...' : 'Update Status'}
            </button>
          </form>

          <div className="status-legend">
            <h3>Status Guide</h3>
            <ul>
              <li>
                <strong>Open:</strong> Report is active and unresolved.
              </li>
              <li>
                <strong>Claimed:</strong> Owner has contacted or claimed the item.
              </li>
              <li>
                <strong>Returned:</strong> Item has been handed back to the owner.
              </li>
            </ul>
          </div>

          <hr className="divider" />

          <div className="sidebar-meta">
            <div>
              <span>Created</span>
              <span>{formatDateTime(item.createdAt)}</span>
            </div>
          </div>
        </aside>
      </div>

      <ConfirmModal
        isOpen={showDeleteModal}
        title="Delete Item Report"
        message={`Are you sure you want to permanently delete "${item.itemName}"? This action cannot be undone.`}
        confirmText="Delete Report"
        onConfirm={handleConfirmDelete}
        onCancel={() => setShowDeleteModal(false)}
        isProcessing={deleting}
      />
    </div>
  );
}

export default ItemDetails;
