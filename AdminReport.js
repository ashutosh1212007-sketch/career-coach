import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/Authcontext';

export default function AdminReport() {
  const { authFetch } = useAuth();
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    authFetch('/api/admin/report')
      .then(setReport)
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!report) return <p>Loading admin report...</p>;

  return (
    <div className="card">
      <h2>Admin Usage Analytics (Aggregation Report)</h2>
      <div className="stats-row">
        <div className="stat-box">
          <h4>Total Registered Users</h4>
          <p>{report.summary.totalUsers}</p>
        </div>
        <div className="stat-box">
          <h4>Total AI Generations</h4>
          <p>{report.summary.totalGenerations}</p>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>User</th>
            <th>Email</th>
            <th>Role</th>
            <th>Resumes</th>
            <th>Interviews</th>
            <th>Total Requests</th>
            <th>Last Active</th>
          </tr>
        </thead>
        <tbody>
          {report.userUsageReport.map((row) => (
            <tr key={row.userId}>
              <td>{row.name}</td>
              <td>{row.email}</td>
              <td>{row.role}</td>
              <td>{row.resumeCount}</td>
              <td>{row.interviewCount}</td>
              <td><strong>{row.totalRequests}</strong></td>
              <td>{new Date(row.lastActive).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}