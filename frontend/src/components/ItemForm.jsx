import { useState } from 'react';
import { createItem } from '../services/item.service';

const CATEGORIES = [
  'Electronics',
  'ID Card',
  'Books',
  'Bags',
  'Accessories',
  'Other',
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const getInitialFormState = () => ({
  itemName: '',
  description: '',
  reportType: 'Lost',
  category: '',
  location: '',
  reportDate: new Date().toISOString().split('T')[0],
  studentName: '',
  rollNumber: '',
  contactEmail: '',
});

function ItemForm({ onSuccess }) {
  const [formData, setFormData] = useState(getInitialFormState);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const validate = (values) => {
    const newErrors = {};

    if (!values.itemName.trim()) {
      newErrors.itemName = 'Item name is required.';
    }
    if (!values.description.trim()) {
      newErrors.description = 'Description is required.';
    } else if (values.description.trim().length < 10) {
      newErrors.description = 'Please provide at least 10 characters describing the item.';
    }
    if (!['Lost', 'Found'].includes(values.reportType)) {
      newErrors.reportType = 'Please select Lost or Found.';
    }
    if (!CATEGORIES.includes(values.category)) {
      newErrors.category = 'Please select a valid category.';
    }
    if (!values.location.trim()) {
      newErrors.location = 'Location is required.';
    }
    if (!values.reportDate) {
      newErrors.reportDate = 'Report date is required.';
    }
    if (!values.studentName.trim()) {
      newErrors.studentName = 'Student name is required.';
    }
    if (!values.rollNumber.trim()) {
      newErrors.rollNumber = 'Roll number is required.';
    }
    if (!values.contactEmail.trim()) {
      newErrors.contactEmail = 'Contact email is required.';
    } else if (!EMAIL_REGEX.test(values.contactEmail.trim())) {
      newErrors.contactEmail = 'Please enter a valid email address.';
    }

    return newErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (serverError) {
      setServerError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const validationErrors = validate(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      setSubmitting(true);
      const createdItem = await createItem({
        itemName: formData.itemName.trim(),
        description: formData.description.trim(),
        reportType: formData.reportType,
        category: formData.category,
        location: formData.location.trim(),
        reportDate: formData.reportDate,
        studentName: formData.studentName.trim(),
        rollNumber: formData.rollNumber.trim(),
        contactEmail: formData.contactEmail.trim(),
      });

      // Clear form on successful submission
      setFormData(getInitialFormState());
      setErrors({});

      if (onSuccess) {
        onSuccess(createdItem);
      }
    } catch (error) {
      setServerError(error.message || 'Failed to submit the report. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setFormData(getInitialFormState());
    setErrors({});
    setServerError('');
  };

  return (
    <form className="card form-card" onSubmit={handleSubmit} noValidate>
      {serverError && (
        <div className="alert alert-error" role="alert">
          {serverError}
        </div>
      )}

      <div className="form-section">
        <h2 className="form-section-title">Item Information</h2>
        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="itemName">
              Item Name <span className="required-star">*</span>
            </label>
            <input
              id="itemName"
              name="itemName"
              type="text"
              placeholder="e.g., Dell Laptop Charger, Blue Backpack"
              value={formData.itemName}
              onChange={handleChange}
              className={errors.itemName ? 'input-error' : ''}
            />
            {errors.itemName && <span className="field-error">{errors.itemName}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="reportType">
              Report Type <span className="required-star">*</span>
            </label>
            <select
              id="reportType"
              name="reportType"
              value={formData.reportType}
              onChange={handleChange}
              className={errors.reportType ? 'input-error' : ''}
            >
              <option value="Lost">Lost</option>
              <option value="Found">Found</option>
            </select>
            {errors.reportType && <span className="field-error">{errors.reportType}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="category">
              Category <span className="required-star">*</span>
            </label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              className={errors.category ? 'input-error' : ''}
            >
              <option value="">-- Select Category --</option>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            {errors.category && <span className="field-error">{errors.category}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="reportDate">
              Report Date <span className="required-star">*</span>
            </label>
            <input
              id="reportDate"
              name="reportDate"
              type="date"
              value={formData.reportDate}
              onChange={handleChange}
              className={errors.reportDate ? 'input-error' : ''}
            />
            {errors.reportDate && <span className="field-error">{errors.reportDate}</span>}
          </div>

          <div className="form-group form-group-full">
            <label htmlFor="location">
              Location <span className="required-star">*</span>
            </label>
            <input
              id="location"
              name="location"
              type="text"
              placeholder="e.g., Central Library 2nd Floor, Block B Room 204"
              value={formData.location}
              onChange={handleChange}
              className={errors.location ? 'input-error' : ''}
            />
            {errors.location && <span className="field-error">{errors.location}</span>}
          </div>

          <div className="form-group form-group-full">
            <label htmlFor="description">
              Description <span className="required-star">*</span>
            </label>
            <textarea
              id="description"
              name="description"
              rows="4"
              placeholder="Include color, brand, identifying marks, or where/when it was last seen."
              value={formData.description}
              onChange={handleChange}
              className={errors.description ? 'input-error' : ''}
            />
            {errors.description && <span className="field-error">{errors.description}</span>}
          </div>
        </div>
      </div>

      <div className="form-section">
        <h2 className="form-section-title">Reporter Details</h2>
        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="studentName">
              Student Name <span className="required-star">*</span>
            </label>
            <input
              id="studentName"
              name="studentName"
              type="text"
              placeholder="Enter full name"
              value={formData.studentName}
              onChange={handleChange}
              className={errors.studentName ? 'input-error' : ''}
            />
            {errors.studentName && <span className="field-error">{errors.studentName}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="rollNumber">
              Roll Number <span className="required-star">*</span>
            </label>
            <input
              id="rollNumber"
              name="rollNumber"
              type="text"
              placeholder="Enter university roll number"
              value={formData.rollNumber}
              onChange={handleChange}
              className={errors.rollNumber ? 'input-error' : ''}
            />
            {errors.rollNumber && <span className="field-error">{errors.rollNumber}</span>}
          </div>

          <div className="form-group form-group-full">
            <label htmlFor="contactEmail">
              Contact Email <span className="required-star">*</span>
            </label>
            <input
              id="contactEmail"
              name="contactEmail"
              type="email"
              placeholder="student@university.edu"
              value={formData.contactEmail}
              onChange={handleChange}
              className={errors.contactEmail ? 'input-error' : ''}
            />
            {errors.contactEmail && <span className="field-error">{errors.contactEmail}</span>}
          </div>
        </div>
      </div>

      <div className="status-auto-note">
        <strong>Initial Status:</strong> All new reports are automatically assigned the{' '}
        <span className="inline-highlight">Open</span> status upon submission.
      </div>

      <div className="form-actions">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleReset}
          disabled={submitting}
        >
          Clear Form
        </button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Submitting Report...' : 'Submit Report'}
        </button>
      </div>
    </form>
  );
}

export default ItemForm;
