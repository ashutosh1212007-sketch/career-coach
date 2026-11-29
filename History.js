import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/Authcontext';

export default function History() {
  const { authFetch } = useAuth();
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    authFetch('/api/ai/history')
      .then(setItems)
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div className="card">
      <h2>Saved AI Generation History</h2>
      {error && <p className="error">{error}</p>}
      {items.length === 0 ? (
        <p>No generations saved yet.</p>
      ) : (
        items.map((item) => (
          <div key={item._id} className="history-item">
            <div className="history-header">
              <span className="badge">{item.type.toUpperCase()}</span>
              <strong>Role: {item.targetRole}</strong>
              <span>{new Date(item.createdAt).toLocaleString()}</span>
            </div>
            <pre>{item.output}</pre>
          </div>
        ))
      )}
    </div>
  );
}