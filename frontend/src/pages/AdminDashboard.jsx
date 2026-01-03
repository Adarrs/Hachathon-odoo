import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Dashboard.css';

function AdminDashboard({ user, onSignOut }) {
  const [activeTab, setActiveTab] = useState('leaves');
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (activeTab === 'leaves') {
      fetchAllLeaves();
    }
  }, [activeTab]);

  const fetchAllLeaves = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/leave/all');
      setLeaves(response.data);
    } catch (error) {
      console.error('Error fetching leaves:', error);
      setMessage('Failed to fetch leave requests');
    } finally {
      setLoading(false);
    }
  };

  const handleReviewLeave = async (leaveId, status) => {
    setLoading(true);
    setMessage('');
    try {
      await axios.put(`/api/leave/review/${leaveId}`, {
        status,
        reviewedBy: user.id
      });
      setMessage(`Leave ${status} successfully!`);
      fetchAllLeaves();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to review leave');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return '#4caf50';
      case 'rejected': return '#f44336';
      case 'pending': return '#ff9800';
      default: return '#666';
    }
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Dayflow HRMS - Admin</h1>
        <div className="header-right">
          <span>Welcome, {user.name}</span>
          <button onClick={onSignOut} className="signout-btn">Sign Out</button>
        </div>
      </header>

      <div className="dashboard-content">
        <nav className="dashboard-nav">
          <button
            className={activeTab === 'leaves' ? 'active' : ''}
            onClick={() => setActiveTab('leaves')}
          >
            Leave Approvals
          </button>
        </nav>

        <div className="dashboard-main">
          {message && (
            <div className={`message ${message.includes('success') ? 'success' : 'error'}`}>
              {message}
            </div>
          )}

          {activeTab === 'leaves' && (
            <div className="tab-content">
              <h2>All Leave Requests</h2>
              {loading && leaves.length === 0 ? (
                <p>Loading...</p>
              ) : leaves.length === 0 ? (
                <p>No leave requests found</p>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Employee</th>
                      <th>Department</th>
                      <th>Start Date</th>
                      <th>End Date</th>
                      <th>Reason</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaves.map((leave) => (
                      <tr key={leave._id}>
                        <td>
                          <div>
                            <strong>{leave.userId?.name || 'N/A'}</strong>
                            <br />
                            <small>{leave.userId?.email || ''}</small>
                          </div>
                        </td>
                        <td>{leave.userId?.department || 'N/A'}</td>
                        <td>{new Date(leave.startDate).toLocaleDateString()}</td>
                        <td>{new Date(leave.endDate).toLocaleDateString()}</td>
                        <td>{leave.reason}</td>
                        <td>
                          <span
                            className="status-badge"
                            style={{ backgroundColor: getStatusColor(leave.status) }}
                          >
                            {leave.status}
                          </span>
                        </td>
                        <td>
                          {leave.status === 'pending' ? (
                            <div className="action-buttons">
                              <button
                                onClick={() => handleReviewLeave(leave._id, 'approved')}
                                disabled={loading}
                                className="approve-btn"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => handleReviewLeave(leave._id, 'rejected')}
                                disabled={loading}
                                className="reject-btn"
                              >
                                Reject
                              </button>
                            </div>
                          ) : (
                            <span className="reviewed-info">
                              Reviewed by {leave.reviewedBy?.name || 'Admin'}
                              <br />
                              <small>
                                {leave.reviewedAt
                                  ? new Date(leave.reviewedAt).toLocaleDateString()
                                  : ''}
                              </small>
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;

