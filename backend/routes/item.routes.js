const express = require('express');
const {
  createItem,
  getAllItems,
  getItemById,
  updateItem,
  deleteItem,
} = require('../controllers/item.controller');

const router = express.Router();

router.route('/').get(getAllItems).post(createItem);
router.route('/:id').get(getItemById).put(updateItem).delete(deleteItem);

module.exports = router;
