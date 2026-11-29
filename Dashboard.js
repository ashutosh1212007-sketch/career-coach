import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/Authcontext';

export default function Dashboard() {
  const { authFetch } = useAuth();
  const [profile, setProfile] = useState({ education: '', skills: '', experience: '' });
  const [targetRole, setTargetRole] = useState('');
  const [aiOutput, setAiOutput] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    authFetch('/api/profile')
      .then((data) => {
        if (data) {
          setProfile({
            education: data.education || '',
            skills: Array.isArray(data.skills) ? data.skills.join(', ') : '',
            experience: data.experience || '',
          });
        }
      })
      .catch(() => {});
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setStatus('');
    try {
      await authFetch('/api/profile', {
        method: 'POST',
        body: JSON.stringify(profile),
      });
      setStatus('Profile saved successfully!');
    } catch (err) {
      setStatus(`Error: ${err.message}`);
    }
  };

  const handleGenerate = async (endpoint) => {
    setLoading(true);
    setStatus('');
    setAiOutput('');
    try {
      const data = await authFetch(`/api/ai/${endpoint}`, {
        method: 'POST',
        body: JSON.stringify({ targetRole }),
      });
      setAiOutput(data.output);
    } catch (err) {
      setStatus(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid-two">
      <div className="card">
        <h3>1. Your Career Profile</h3>
        {status && <p className="status">{status}</p>}
        <form onSubmit={handleSaveProfile}>
          <label>Education</label>
          <input
            type="text"
            placeholder="e.g., B.Tech in Computer Science, XYZ University"
            value={profile.education}
            onChange={(e) => setProfile({ ...profile, education: e.target.value })}
            required
          />
          <label>Skills (comma-separated)</label>
          <input
            type="text"
            placeholder="e.g., React, Node.js, MongoDB, REST APIs"
            value={profile.skills}
            onChange={(e) => setProfile({ ...profile, skills: e.target.value })}
            required
          />
          <label>Experience</label>
          <textarea
            rows="4"
            placeholder="Summarize your internships, projects, or work history..."
            value={profile.experience}
            onChange={(e) => setProfile({ ...profile, experience: e.target.value })}
            required
          />
          <button type="submit" className="btn-primary">Save Profile</button>
        </form>
      </div>

      <div className="card">
        <h3>2. AI Career Assistant</h3>
        <label>Target Job Role</label>
        <input
          type="text"
          placeholder="e.g., Full Stack Developer"
          value={targetRole}
          onChange={(e) => setTargetRole(e.target.value)}
        />
        <div className="btn-group">
          <button
            onClick={() => handleGenerate('resume')}
            disabled={loading}
            className="btn-primary"
          >
            Generate Resume Content
          </button>
          <button
            onClick={() => handleGenerate('interview')}
            disabled={loading}
            className="btn-secondary"
          >
            Generate Interview Questions
          </button>
        </div>

        {loading && <p>Generating AI response...</p>}
        {aiOutput && (
          <div className="ai-result">
            <h4>Generated Output</h4>
            <pre>{aiOutput}</pre>
          </div>
        )}
      </div>
    </div>
  );
}