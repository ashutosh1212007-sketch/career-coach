const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { rateLimiter } = require('../middleware/rateLimitMiddleware');
const Profile = require('../models/Profile');
const Generation = require('../models/Generation');

// Helper function to call Google Gemini API
async function callGeminiAPI(promptText) {
  const apiKey = process.env.AI_API_KEY ? process.env.AI_API_KEY.trim() : '';
  const apiUrl =
    process.env.AI_API_URL ||
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

  if (!apiKey) {
    throw new Error('AI_API_KEY is missing in backend/.env');
  }

  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [{ text: promptText }],
        },
      ],
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    const errMsg = data?.error?.message || JSON.stringify(data);
    throw new Error(`AI Service Error (${response.status}): ${errMsg}`);
  }

  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('No text returned from Gemini API.');
  }

  return text;
}

// @route   POST /api/ai/resume
// @desc    Generate tailored resume summary and bullet points
// @access  Private
router.post('/resume', protect, rateLimiter, async (req, res) => {
  try {
    const { targetRole } = req.body;
    if (!targetRole || !targetRole.trim()) {
      return res.status(400).json({ message: 'Target job role is required.' });
    }

    const profile = await Profile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({
        message: 'Please save your profile details first before generating content.',
      });
    }

    const prompt = `Act as an expert technical recruiter and career coach. Based on the candidate's background below, generate tailored resume content for the target role of "${targetRole.trim()}".

Candidate Details:
- Education: ${profile.education || 'Not specified'}
- Skills: ${Array.isArray(profile.skills) ? profile.skills.join(', ') : profile.skills || 'Not specified'}
- Experience: ${profile.experience || 'Not specified'}

Provide:
1. A strong, ATS-friendly 3-sentence Professional Summary.
2. 5 impactful, action-verb-driven Resume Bullet Points tailored to the role.

Keep the formatting clean and ready to copy-paste.`;

    const generatedContent = await callGeminiAPI(prompt);

    const saved = await Generation.create({
      user: req.user._id,
      type: 'resume',
      targetRole: targetRole.trim(),
      content: generatedContent,
    });

    res.status(201).json({
      message: 'Resume content generated successfully',
      generation: saved,
    });
  } catch (error) {
    console.error('Resume Generation Error:', error.message);
    res.status(500).json({ message: error.message || 'Server error generating resume' });
  }
});

// @route   POST /api/ai/interview
// @desc    Generate tailored interview questions and preparation tips
// @access  Private
router.post('/interview', protect, rateLimiter, async (req, res) => {
  try {
    const { targetRole } = req.body;
    if (!targetRole || !targetRole.trim()) {
      return res.status(400).json({ message: 'Target job role is required.' });
    }

    const profile = await Profile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({
        message: 'Please save your profile details first before generating questions.',
      });
    }

    const prompt = `Act as a senior hiring manager interviewing a candidate for the role of "${targetRole.trim()}".

Candidate Background:
- Education: ${profile.education || 'Not specified'}
- Skills: ${Array.isArray(profile.skills) ? profile.skills.join(', ') : profile.skills || 'Not specified'}
- Experience: ${profile.experience || 'Not specified'}

Generate 6 tailored interview questions (a mix of technical, situational, and behavioral questions based on their skills and target role). For each question, include a brief "Interviewer Tip" explaining what a strong answer should cover.`;

    const generatedContent = await callGeminiAPI(prompt);

    const saved = await Generation.create({
      user: req.user._id,
      type: 'interview',
      targetRole: targetRole.trim(),
      content: generatedContent,
    });

    res.status(201).json({
      message: 'Interview questions generated successfully',
      generation: saved,
    });
  } catch (error) {
    console.error('Interview Generation Error:', error.message);
    res.status(500).json({ message: error.message || 'Server error generating interview questions' });
  }
});

// @route   GET /api/ai/history
// @desc    Fetch logged-in user's saved AI generations
// @access  Private
router.get('/history', protect, async (req, res) => {
  try {
    const history = await Generation.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(history);
  } catch (error) {
    console.error('History Fetch Error:', error.message);
    res.status(500).json({ message: 'Failed to load generation history' });
  }
});

module.exports = router;