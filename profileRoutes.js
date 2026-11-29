const express = require('express');
const Profile = require('../models/Profile');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// GET /api/profile
router.get('/', protect, async (req, res) => {
  try {
    const profile = await Profile.findOne({ user: req.user._id });
    res.json(profile || null);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/profile (Create or Update with Mongoose validation)
router.post('/', protect, async (req, res) => {
  try {
    const { education, skills, experience } = req.body;
    const formattedSkills = Array.isArray(skills)
      ? skills
      : typeof skills === 'string'
      ? skills.split(',').map((s) => s.trim()).filter(Boolean)
      : [];

    const profile = await Profile.findOneAndUpdate(
      { user: req.user._id },
      { user: req.user._id, education, skills: formattedSkills, experience },
      { new: true, upsert: true, runValidators: true }
    );

    res.json(profile);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;