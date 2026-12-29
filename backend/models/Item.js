const mongoose = require('mongoose');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const REPORT_TYPES = ['Lost', 'Found'];
const CATEGORIES = [
  'Electronics',
  'ID Card',
  'Books',
  'Bags',
  'Accessories',
  'Other',
];
const STATUS_VALUES = ['Open', 'Claimed', 'Returned'];

const itemSchema = new mongoose.Schema(
  {
    itemName: {
      type: String,
      required: [true, 'Item name is required'],
      trim: true,
      maxlength: [120, 'Item name cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [1500, 'Description cannot exceed 1500 characters'],
    },
    reportType: {
      type: String,
      enum: {
        values: REPORT_TYPES,
        message: 'Report type must be either Lost or Found',
      },
      required: [true, 'Report type is required'],
    },
    category: {
      type: String,
      enum: {
        values: CATEGORIES,
        message: 'Invalid category selected',
      },
      required: [true, 'Category is required'],
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      maxlength: [200, 'Location cannot exceed 200 characters'],
    },
    reportDate: {
      type: Date,
      required: [true, 'Report date is required'],
    },
    studentName: {
      type: String,
      required: [true, 'Student name is required'],
      trim: true,
      maxlength: [100, 'Student name cannot exceed 100 characters'],
    },
    rollNumber: {
      type: String,
      required: [true, 'Roll number is required'],
      trim: true,
      maxlength: [40, 'Roll number cannot exceed 40 characters'],
    },
    contactEmail: {
      type: String,
      required: [true, 'Contact email is required'],
      trim: true,
      lowercase: true,
      match: [EMAIL_REGEX, 'Please provide a valid contact email address'],
    },
    status: {
      type: String,
      enum: {
        values: STATUS_VALUES,
        message: 'Status must be Open, Claimed, or Returned',
      },
      default: 'Open',
    },
  },
  {
    timestamps: true,
    collection: 'items',
  }
);

const Item = mongoose.model('Item', itemSchema);

module.exports = Item;
module.exports.REPORT_TYPES = REPORT_TYPES;
module.exports.CATEGORIES = CATEGORIES;
module.exports.STATUS_VALUES = STATUS_VALUES;
