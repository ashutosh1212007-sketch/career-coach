const mongoose = require('mongoose');

const generationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: ['resume', 'interview'],
      required: true,
    },
    targetRole: {
      type: String,
      trim: true,
      default: 'General Role',
    },
    promptSnapshot: {
      type: String,
      required: true,
    },
    output: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Generation', generationSchema);