const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    education: {
      type: String,
      required: [true, 'Education details are required'],
      minlength: [5, 'Education must be at least 5 characters'],
      trim: true,
    },
    skills: {
      type: [String],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one skill is required',
      },
    },
    experience: {
      type: String,
      required: [true, 'Experience summary is required'],
      minlength: [10, 'Experience must be at least 10 characters'],
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Profile', profileSchema);