const express = require('express');
const Generation = require('../models/Generation');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

// GET /api/admin/report - MongoDB Aggregation Pipeline
router.get('/report', protect, adminOnly, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalGenerations = await Generation.countDocuments();

    // Aggregate usage grouped by user and generation type
    const userUsageReport = await Generation.aggregate([
      {
        $group: {
          _id: '$user',
          totalRequests: { $sum: 1 },
          resumeCount: {
            $sum: { $cond: [{ $eq: ['$type', 'resume'] }, 1, 0] },
          },
          interviewCount: {
            $sum: { $cond: [{ $eq: ['$type', 'interview'] }, 1, 0] },
          },
          lastActive: { $max: '$createdAt' },
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'userDetails',
        },
      },
      { $unwind: '$userDetails' },
      {
        $project: {
          _id: 0,
          userId: '$_id',
          name: '$userDetails.name',
          email: '$userDetails.email',
          role: '$userDetails.role',
          totalRequests: 1,
          resumeCount: 1,
          interviewCount: 1,
          lastActive: 1,
        },
      },
      { $sort: { totalRequests: -1 } },
    ]);

    // Aggregate usage by type overall
    const typeBreakdown = await Generation.aggregate([
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 },
        },
      },
    ]);

    res.json({
      summary: { totalUsers, totalGenerations, typeBreakdown },
      userUsageReport,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;