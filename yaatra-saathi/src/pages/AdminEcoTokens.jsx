import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import './AdminDashboard.css';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const AdminEcoTokens = () => {
  const { user } = useAuth();
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState('pending');
  const [selected, setSelected] = useState(null);
  const [reviewData, setReviewData] = useState({
    status: 'approved',
    tokensAwarded: 0,
    reviewNotes: ''
  });

  useEffect(() => {
    if (user?.isAdmin) {
      fetchSubmissions();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, user]);

  const fetchSubmissions = async () => {
    try {
      setLoading(true);
      const query = statusFilter === 'all' ? '' : `?status=${statusFilter}`;
      const res = await fetch(`${API_BASE_URL}/api/admin/ecotokens${query}`, {
        headers: { 'user-id': user?._id }
      });
      const data = await res.json();
      if (data.success) {
        setSubmissions(data.submissions || []);
      } else {
        console.error('Fetch EcoTokens failed:', data.message);
      }
    } catch (error) {
      console.error('Fetch EcoTokens error:', error);
      alert('Failed to load EcoToken submissions');
    } finally {
      setLoading(false);
    }
  };

  const openReview = (submission) => {
    setSelected(submission);
    setReviewData({
      status: 'approved',
      tokensAwarded: submission.tokensRequested || 0,
      reviewNotes: ''
    });
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!selected) return;
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/admin/ecotokens/${selected._id}/review`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'user-id': user?._id
          },
          body: JSON.stringify({
            status: reviewData.status,
            tokensAwarded:
              reviewData.status === 'approved' ? Number(reviewData.tokensAwarded || 0) : 0,
            reviewNotes: reviewData.reviewNotes,
            reviewedBy: user?._id
          })
        }
      );
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.message || 'Error updating EcoToken status');
      }
      setSelected(null);
      fetchSubmissions();
    } catch (error) {
      console.error('Review EcoToken error:', error);
      alert(error.message || 'Failed to update EcoToken status');
    }
  };

  if (!user || !user.isAdmin) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">🔒</div>
        <h3>Admin access required</h3>
      </div>
    );
  }

  return (
    <div>
      <div
        style={{
          marginBottom: 20,
          display: 'flex',
          gap: 12,
          alignItems: 'center',
          flexWrap: 'wrap'
        }}
      >
        <h2>EcoToken Submissions</h2>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{ padding: 8, borderRadius: 6, border: '1px solid #cbd5e1' }}
        >
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="all">All</option>
        </select>
      </div>

      <div className="admin-table-container">
        {loading ? (
          <div className="loading-spinner">
            <div className="spinner" />
          </div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>User</th>
                <th>Title</th>
                <th>Type</th>
                <th>Requested</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {submissions.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: 40 }}>
                    No submissions found
                  </td>
                </tr>
              ) : (
                submissions.map((s) => (
                  <tr key={s._id}>
                    <td>{s._id.slice(-6)}</td>
                    <td>{s.userId?.email || 'N/A'}</td>
                    <td>{s.title}</td>
                    <td>{s.submissionType}</td>
                    <td>{s.tokensRequested}</td>
                    <td>
                      <span className={`status-badge ${s.status}`}>{s.status}</span>
                    </td>
                    <td>{new Date(s.createdAt).toLocaleDateString()}</td>
                    <td>
                      {s.status === 'pending' && (
                        <button
                          className="action-btn primary"
                          onClick={() => openReview(s)}
                        >
                          Review
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Review EcoToken Submission</h2>
              <button className="modal-close" onClick={() => setSelected(null)}>
                ×
              </button>
            </div>

            <div style={{ marginBottom: 16 }}>
              <strong>{selected.title}</strong>
              <p style={{ marginTop: 8 }}>{selected.description}</p>
            </div>

            <form onSubmit={submitReview}>
              <div className="form-group">
                <label>Status</label>
                <select
                  value={reviewData.status}
                  onChange={(e) =>
                    setReviewData((prev) => ({ ...prev, status: e.target.value }))
                  }
                >
                  <option value="approved">Approve</option>
                  <option value="rejected">Reject</option>
                </select>
              </div>

              {reviewData.status === 'approved' && (
                <div className="form-group">
                  <label>Tokens to award</label>
                  <input
                    type="number"
                    min="0"
                    value={reviewData.tokensAwarded}
                    onChange={(e) =>
                      setReviewData((prev) => ({
                        ...prev,
                        tokensAwarded: e.target.value
                      }))
                    }
                    required
                  />
                </div>
              )}

              <div className="form-group">
                <label>Review notes</label>
                <textarea
                  value={reviewData.reviewNotes}
                  onChange={(e) =>
                    setReviewData((prev) => ({ ...prev, reviewNotes: e.target.value }))
                  }
                />
              </div>

              <div className="form-actions">
                <button type="submit" className="action-btn primary">
                  Save
                </button>
                <button
                  type="button"
                  className="action-btn secondary"
                  onClick={() => setSelected(null)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminEcoTokens;


