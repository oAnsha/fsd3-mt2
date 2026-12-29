const Item = require('../models/Item');

// GET /api/dashboard - Return live statistics calculated dynamically from MongoDB
const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalReports,
      totalLost,
      totalFound,
      totalOpen,
      totalReturned,
      totalClaimed,
      recentReports,
    ] = await Promise.all([
      Item.countDocuments(),
      Item.countDocuments({ reportType: 'Lost' }),
      Item.countDocuments({ reportType: 'Found' }),
      Item.countDocuments({ status: 'Open' }),
      Item.countDocuments({ status: 'Returned' }),
      Item.countDocuments({ status: 'Claimed' }),
      Item.find().sort({ createdAt: -1 }).limit(6),
    ]);

    return res.status(200).json({
      totalReports,
      totalLost,
      totalFound,
      totalOpen,
      totalReturned,
      totalClaimed,
      recentReports,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
};
