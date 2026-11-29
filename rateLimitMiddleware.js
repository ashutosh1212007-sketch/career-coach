const Generation = require('../models/Generation');

const checkRequestLimit = async (req, res, next) => {
  try {
    // Admins are exempt from daily limits
    if (req.user.role === 'Admin') return next();

    const limit = parseInt(process.env.DAILY_REQUEST_LIMIT, 10) || 10;
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const requestCount = await Generation.countDocuments({
      user: req.user._id,
      createdAt: { $gte: startOfDay },
    });

    if (requestCount >= limit) {
      return res.status(429).json({
        message: `Daily AI generation limit (${limit}) reached. Try again tomorrow.`,
      });
    }

    req.remainingRequests = limit - requestCount;
    next();
  } catch (error) {
    res.status(500).json({ message: 'Error checking request limit' });
  }
};

module.exports = checkRequestLimit;