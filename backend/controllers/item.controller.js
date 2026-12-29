const mongoose = require('mongoose');
const Item = require('../models/Item');
const { REPORT_TYPES, CATEGORIES, STATUS_VALUES } = require('../models/Item');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// POST /api/items - Create a new lost or found item report
const createItem = async (req, res, next) => {
  try {
    const {
      itemName,
      description,
      reportType,
      category,
      location,
      reportDate,
      studentName,
      rollNumber,
      contactEmail,
    } = req.body;

    // Validate required fields
    const missingFields = [];
    if (!itemName || !String(itemName).trim()) missingFields.push('itemName');
    if (!description || !String(description).trim()) missingFields.push('description');
    if (!reportType || !String(reportType).trim()) missingFields.push('reportType');
    if (!category || !String(category).trim()) missingFields.push('category');
    if (!location || !String(location).trim()) missingFields.push('location');
    if (!reportDate) missingFields.push('reportDate');
    if (!studentName || !String(studentName).trim()) missingFields.push('studentName');
    if (!rollNumber || !String(rollNumber).trim()) missingFields.push('rollNumber');
    if (!contactEmail || !String(contactEmail).trim()) missingFields.push('contactEmail');

    if (missingFields.length > 0) {
      return res.status(400).json({
        message: `Missing required fields: ${missingFields.join(', ')}`,
      });
    }

    if (!EMAIL_REGEX.test(String(contactEmail).trim())) {
      return res.status(400).json({
        message: 'Please provide a valid contact email address',
      });
    }

    const parsedDate = new Date(reportDate);
    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        message: 'Please provide a valid report date',
      });
    }

    // Always force initial status to "Open" on creation (ignore client-supplied status)
    const newItem = new Item({
      itemName: String(itemName).trim(),
      description: String(description).trim(),
      reportType: String(reportType).trim(),
      category: String(category).trim(),
      location: String(location).trim(),
      reportDate: parsedDate,
      studentName: String(studentName).trim(),
      rollNumber: String(rollNumber).trim(),
      contactEmail: String(contactEmail).trim().toLowerCase(),
      status: 'Open',
    });

    const savedItem = await newItem.save();
    return res.status(201).json(savedItem);
  } catch (error) {
    next(error);
  }
};

// GET /api/items - Fetch all item reports with optional search and filters
const getAllItems = async (req, res, next) => {
  try {
    const { search, reportType, category, status } = req.query;
    const filter = {};

    if (search && String(search).trim()) {
      const safeSearch = escapeRegex(String(search).trim());
      filter.itemName = { $regex: safeSearch, $options: 'i' };
    }

    if (reportType && reportType !== 'All') {
      if (!REPORT_TYPES.includes(reportType)) {
        return res.status(400).json({
          message: `Invalid reportType filter. Must be one of: ${REPORT_TYPES.join(', ')}`,
        });
      }
      filter.reportType = reportType;
    }

    if (category && category !== 'All') {
      if (!CATEGORIES.includes(category)) {
        return res.status(400).json({
          message: `Invalid category filter. Must be one of: ${CATEGORIES.join(', ')}`,
        });
      }
      filter.category = category;
    }

    if (status && status !== 'All') {
      if (!STATUS_VALUES.includes(status)) {
        return res.status(400).json({
          message: `Invalid status filter. Must be one of: ${STATUS_VALUES.join(', ')}`,
        });
      }
      filter.status = status;
    }

    const items = await Item.find(filter).sort({ createdAt: -1 });
    return res.status(200).json(items);
  } catch (error) {
    next(error);
  }
};

// GET /api/items/:id - Fetch a single item by ID
const getItemById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid item ID format' });
    }

    const item = await Item.findById(id);
    if (!item) {
      return res.status(404).json({ message: 'Item report not found' });
    }

    return res.status(200).json(item);
  } catch (error) {
    next(error);
  }
};

// PUT /api/items/:id - Update item information or status
const updateItem = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid item ID format' });
    }

    const allowedFields = [
      'itemName',
      'description',
      'reportType',
      'category',
      'location',
      'reportDate',
      'studentName',
      'rollNumber',
      'contactEmail',
      'status',
    ];

    const updates = {};
    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: 'No valid fields provided for update',
      });
    }

    if (
      updates.contactEmail !== undefined &&
      !EMAIL_REGEX.test(String(updates.contactEmail).trim())
    ) {
      return res.status(400).json({
        message: 'Please provide a valid contact email address',
      });
    }

    if (updates.reportDate !== undefined) {
      const parsedDate = new Date(updates.reportDate);
      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({
          message: 'Please provide a valid report date',
        });
      }
      updates.reportDate = parsedDate;
    }

    const updatedItem = await Item.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!updatedItem) {
      return res.status(404).json({ message: 'Item report not found' });
    }

    return res.status(200).json(updatedItem);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/items/:id - Delete an item report
const deleteItem = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid item ID format' });
    }

    const deletedItem = await Item.findByIdAndDelete(id);
    if (!deletedItem) {
      return res.status(404).json({ message: 'Item report not found' });
    }

    return res.status(200).json({
      message: 'Item report deleted successfully',
      deletedItem,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createItem,
  getAllItems,
  getItemById,
  updateItem,
  deleteItem,
};
