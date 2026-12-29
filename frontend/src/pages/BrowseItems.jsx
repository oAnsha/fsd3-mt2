import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getAllItems, deleteItem } from '../services/item.service';
import ItemList from '../components/ItemList';
import ConfirmModal from '../components/ConfirmModal';

const REPORT_TYPES = ['All', 'Lost', 'Found'];
const CATEGORIES = [
  'All',
  'Electronics',
  'ID Card',
  'Books',
  'Bags',
  'Accessories',
  'Other',
];

function BrowseItems() {
  const [items, setItems] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [reportTypeFilter, setReportTypeFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notification, setNotification] = useState(null);

  const [itemToDelete, setItemToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchItems = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await getAllItems({
        search: searchQuery,
        reportType: reportTypeFilter,
        category: categoryFilter,
      });
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Failed to load item reports.');
    } finally {
      setLoading(false);
    }
  }, [searchQuery, reportTypeFilter, categoryFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchItems();
    }, 200);

    return () => clearTimeout(timer);
  }, [fetchItems]);

  const handleClearFilters = () => {
    setSearchQuery('');
    setReportTypeFilter('All');
    setCategoryFilter('All');
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;

    try {
      setDeleting(true);
      setNotification(null);
      await deleteItem(itemToDelete._id);
      const deletedName = itemToDelete.itemName;
      setItemToDelete(null);
      setNotification({
        type: 'success',
        message: `"${deletedName}" was deleted successfully.`,
      });
      await fetchItems();
    } catch (err) {
      setNotification({
        type: 'error',
        message: err.message || 'Failed to delete the report.',
      });
      setItemToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' || reportTypeFilter !== 'All' || categoryFilter !== 'All';

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Browse Lost &amp; Found Items</h1>
          <p className="page-subtitle">
            Search and filter campus reports stored in the database.
          </p>
        </div>
        <div className="page-header-actions">
          <Link to="/report" className="btn btn-primary">
            + Report Item
          </Link>
        </div>
      </div>

      {notification && (
        <div
          className={`alert ${
            notification.type === 'success' ? 'alert-success' : 'alert-error'
          } alert-with-action`}
          role="status"
        >
          <span>{notification.message}</span>
          <button
            type="button"
            className="alert-dismiss"
            onClick={() => setNotification(null)}
            aria-label="Dismiss notification"
          >
            &times;
          </button>
        </div>
      )}

      <section className="card filter-bar" aria-label="Search and filter items">
        <div className="filter-group filter-search">
          <label htmlFor="searchItems">Search by Item Name</label>
          <input
            id="searchItems"
            type="search"
            placeholder="Search e.g., Charger, ID Card, Wallet..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label htmlFor="filterReportType">Report Type</label>
          <select
            id="filterReportType"
            value={reportTypeFilter}
            onChange={(e) => setReportTypeFilter(e.target.value)}
          >
            {REPORT_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="filterCategory">Category</label>
          <select
            id="filterCategory"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        {hasActiveFilters && (
          <div className="filter-actions">
            <button type="button" className="btn btn-secondary" onClick={handleClearFilters}>
              Clear Filters
            </button>
          </div>
        )}
      </section>

      {error && (
        <div className="alert alert-error alert-with-action" role="alert">
          <span>{error}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={fetchItems}>
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="loading-state card">
          <div className="spinner" aria-hidden="true" />
          <p>Fetching item reports...</p>
        </div>
      ) : (
        <>
          <div className="results-summary">
            Showing <strong>{items.length}</strong>{' '}
            {items.length === 1 ? 'report' : 'reports'}
            {hasActiveFilters ? ' matching your filters' : ''}.
          </div>
          <ItemList
            items={items}
            onDeleteRequest={(item) => setItemToDelete(item)}
            emptyMessage={
              hasActiveFilters
                ? 'No items matched your current search and filter criteria.'
                : 'No lost or found reports have been submitted yet.'
            }
          />
        </>
      )}

      <ConfirmModal
        isOpen={Boolean(itemToDelete)}
        title="Delete Item Report"
        message={
          itemToDelete
            ? `Are you sure you want to permanently delete "${itemToDelete.itemName}"? This action cannot be undone.`
            : ''
        }
        confirmText="Delete Report"
        onConfirm={handleConfirmDelete}
        onCancel={() => setItemToDelete(null)}
        isProcessing={deleting}
      />
    </div>
  );
}

export default BrowseItems;
