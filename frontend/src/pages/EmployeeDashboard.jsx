import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Dashboard.css';

function EmployeeDashboard({ user, onSignOut }) {
  const [activeTab, setActiveTab] = useState('profile');
  const [profile, setProfile] = useState(user);
  const [attendance, setAttendance] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Form states
  const [profileForm, setProfileForm] = useState({
    name: user.name || '',
    department: user.department || '',
    position: user.position || '',
    phone: user.phone || ''
  });
  const [leaveForm, setLeaveForm] = useState({
    startDate: '',
    endDate: '',
    reason: ''
  });

  useEffect(() => {
    if (activeTab === 'attendance') {
      fetchAttendance();
    } else if (activeTab === 'leave') {
      fetchLeaves();
    }
  }, [activeTab]);

  const fetchAttendance = async () => {
    try {
      const response = await axios.get(`/api/attendance/history/${user.id}`);
      setAttendance(response.data);
    } catch (error) {
      console.error('Error fetching attendance:', error);
    }
  };

  const fetchLeaves = async () => {
    try {
      const response = await axios.get(`/api/leave/my-leaves/${user.id}`);
      setLeaves(response.data);
    } catch (error) {
      console.error('Error fetching leaves:', error);
    }
  };

  const handleMarkPresent = async () => {
    setLoading(true);
    setMessage('');
    try {
      await axios.post('/api/attendance/mark', { userId: user.id });
      setMessage('Attendance marked successfully!');
      fetchAttendance();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to mark attendance');
    } finally {
      setLoading(false);
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      const response = await axios.put(`/api/employee/profile/${user.id}`, profileForm);
      const updatedUser = response.data.user;
      setProfile(updatedUser);
      // Update localStorage with new user data
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setMessage('Profile updated successfully!');
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleLeaveApply = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      await axios.post('/api/leave/apply', {
        userId: user.id,
        ...leaveForm
      });
      setMessage('Leave application submitted successfully!');
      setLeaveForm({ startDate: '', endDate: '', reason: '' });
      fetchLeaves();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to apply for leave');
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
        <h1>Dayflow HRMS</h1>
        <div className="header-right">
          <span>Welcome, {user.name}</span>
          <button onClick={onSignOut} className="signout-btn">Sign Out</button>
        </div>
      </header>

      <div className="dashboard-content">
        <nav className="dashboard-nav">
          <button
            className={activeTab === 'profile' ? 'active' : ''}
            onClick={() => setActiveTab('profile')}
          >
            Profile
          </button>
          <button
            className={activeTab === 'attendance' ? 'active' : ''}
            onClick={() => setActiveTab('attendance')}
          >
            Attendance
          </button>
          <button
            className={activeTab === 'leave' ? 'active' : ''}
            onClick={() => setActiveTab('leave')}
          >
            Leave Management
          </button>
        </nav>

        <div className="dashboard-main">
          {message && (
            <div className={`message ${message.includes('success') ? 'success' : 'error'}`}>
              {message}
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="tab-content">
              <h2>My Profile</h2>
              <form onSubmit={handleProfileUpdate} className="profile-form">
                <div className="form-row">
                  <div className="form-group">
                    <label>Email</label>
                    <input type="email" value={profile.email} disabled />
                  </div>
                  <div className="form-group">
                    <label>Name</label>
                    <input
                      type="text"
                      value={profileForm.name}
                      onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Department</label>
                    <input
                      type="text"
                      value={profileForm.department}
                      onChange={(e) => setProfileForm({ ...profileForm, department: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Position</label>
                    <input
                      type="text"
                      value={profileForm.position}
                      onChange={(e) => setProfileForm({ ...profileForm, position: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Phone</label>
                  <input
                    type="tel"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  />
                </div>
                <button type="submit" disabled={loading} className="submit-btn">
                  {loading ? 'Updating...' : 'Update Profile'}
                </button>
              </form>
            </div>
          )}

          {activeTab === 'attendance' && (
            <div className="tab-content">
              <h2>Attendance Tracking</h2>
              <div className="attendance-actions">
                <button
                  onClick={handleMarkPresent}
                  disabled={loading}
                  className="mark-present-btn"
                >
                  {loading ? 'Marking...' : 'Mark Present'}
                </button>
              </div>
              <div className="attendance-list">
                <h3>Recent Attendance (Last 7 Days)</h3>
                {attendance.length === 0 ? (
                  <p>No attendance records found</p>
                ) : (
                  <table>
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {attendance.map((record) => (
                        <tr key={record._id}>
                          <td>{new Date(record.date).toLocaleDateString()}</td>
                          <td>
                            <span className={`status-badge ${record.status}`}>
                              {record.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {activeTab === 'leave' && (
            <div className="tab-content">
              <h2>Leave Management</h2>
              <div className="leave-apply">
                <h3>Apply for Leave</h3>
                <form onSubmit={handleLeaveApply} className="leave-form">
                  <div className="form-row">
                    <div className="form-group">
                      <label>Start Date</label>
                      <input
                        type="date"
                        value={leaveForm.startDate}
                        onChange={(e) => setLeaveForm({ ...leaveForm, startDate: e.target.value })}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>End Date</label>
                      <input
                        type="date"
                        value={leaveForm.endDate}
                        onChange={(e) => setLeaveForm({ ...leaveForm, endDate: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Reason</label>
                    <textarea
                      value={leaveForm.reason}
                      onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })}
                      required
                      rows="4"
                    />
                  </div>
                  <button type="submit" disabled={loading} className="submit-btn">
                    {loading ? 'Submitting...' : 'Apply for Leave'}
                  </button>
                </form>
              </div>
              <div className="leave-list">
                <h3>My Leave Requests</h3>
                {leaves.length === 0 ? (
                  <p>No leave requests found</p>
                ) : (
                  <table>
                    <thead>
                      <tr>
                        <th>Start Date</th>
                        <th>End Date</th>
                        <th>Reason</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {leaves.map((leave) => (
                        <tr key={leave._id}>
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
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default EmployeeDashboard;

