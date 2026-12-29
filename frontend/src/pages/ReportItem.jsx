import { useState } from 'react';
import { Link } from 'react-router-dom';
import ItemForm from '../components/ItemForm';

function ReportItem() {
  const [submittedItem, setSubmittedItem] = useState(null);

  const handleSuccess = (createdItem) => {
    setSubmittedItem(createdItem);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Report Lost or Found Item</h1>
          <p className="page-subtitle">
            Provide accurate details so the rightful owner can identify and claim the item quickly.
          </p>
        </div>
        <div className="page-header-actions">
          <Link to="/" className="btn btn-secondary">
            &larr; Back to Dashboard
          </Link>
        </div>
      </div>

      {submittedItem && (
        <div className="alert alert-success alert-with-action" role="status">
          <div>
            <strong>Report submitted successfully!</strong> &ldquo;{submittedItem.itemName}&rdquo;
            has been saved with status <strong>{submittedItem.status}</strong>.
          </div>
          <div className="alert-actions">
            <Link to={`/items/${submittedItem._id}`} className="btn btn-secondary btn-sm">
              View Report
            </Link>
            <Link to="/" className="btn btn-primary btn-sm">
              Go to Dashboard
            </Link>
          </div>
        </div>
      )}

      <ItemForm onSuccess={handleSuccess} />
    </div>
  );
}

export default ReportItem;
