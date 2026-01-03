import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Dashboard.css';

function EmployeeDashboard({ user, onSignOut }) {
  const [activeTab, setActiveTab] = useState('profile');
  const [profile, setProfile] = useState(user);
  const [attendance, setAttendance] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Form states
  const [profileForm, setProfileForm] = useState({
    name: user.name || '',
    department: user.department || '',
    position: user.position || '',
    phone: user.phone || '',
    profilePicture: user.profilePicture || '',
    jobDetails: user.jobDetails || {
      jobTitle: '',
      joiningDate: '',
      workLocation: '',
      manager: '',
      employmentType: '',
      workSchedule: ''
    },
    salaryStructure: user.salaryStructure || {
      basicSalary: 0,
      allowances: { housing: 0, transport: 0, medical: 0, other: 0 },
      deductions: { tax: 0, insurance: 0, other: 0 },
      currency: 'INR',
      payFrequency: 'Monthly'
    }
  });
  const [documents, setDocuments] = useState(user.documents || []);
  const [newDocument, setNewDocument] = useState({ name: '', type: '', url: '' });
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
    } else if (activeTab === 'profile') {
      fetchProfile();
    }
    // Check for notifications on mount
    fetchLeavesForNotifications();
  }, [activeTab]);

  const fetchProfile = async () => {
    try {
      const response = await axios.get(`/api/employee/profile/${user.id}`);
      const userData = response.data;
      setProfile(userData);
      setProfileForm({
        name: userData.name || '',
        department: userData.department || '',
        position: userData.position || '',
        phone: userData.phone || '',
        profilePicture: userData.profilePicture || '',
        jobDetails: userData.jobDetails || {
          jobTitle: '',
          joiningDate: '',
          workLocation: '',
          manager: '',
          employmentType: '',
          workSchedule: ''
        },
        salaryStructure: userData.salaryStructure || {
          basicSalary: 0,
          allowances: { housing: 0, transport: 0, medical: 0, other: 0 },
          deductions: { tax: 0, insurance: 0, other: 0 },
          currency: 'INR',
          payFrequency: 'Monthly'
        }
      });
      setDocuments(userData.documents || []);
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  useEffect(() => {
    // Check for notifications when leaves are fetched
    if (leaves.length > 0) {
      checkNotifications();
    }
  }, [leaves]);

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

  const fetchLeavesForNotifications = async () => {
    try {
      const response = await axios.get(`/api/leave/my-leaves/${user.id}`);
      const fetchedLeaves = response.data;
      setLeaves(fetchedLeaves);
      checkNotifications(fetchedLeaves);
    } catch (error) {
      console.error('Error fetching leaves:', error);
    }
  };

  const checkNotifications = (leavesData = leaves) => {
    if (!leavesData || leavesData.length === 0) return;
    // Get last checked timestamp from localStorage
    const lastChecked = localStorage.getItem(`lastNotificationCheck_${user.id}`);
    const now = new Date();
    
    // Find recently reviewed leaves (within last 24 hours)
    const recentLeaves = leavesData.filter(leave => {
      if (!leave.reviewedAt || leave.status === 'pending') return false;
      const reviewedDate = new Date(leave.reviewedAt);
      const hoursSinceReview = (now - reviewedDate) / (1000 * 60 * 60);
      
      // Show notification if reviewed within last 24 hours
      if (hoursSinceReview <= 24) {
        // Check if we've already shown this notification
        if (lastChecked) {
          const lastCheckedDate = new Date(lastChecked);
          return reviewedDate > lastCheckedDate;
        }
        return true;
      }
      return false;
    });

    // Create notification objects
    const newNotifications = recentLeaves.map(leave => ({
      id: leave._id,
      type: leave.status === 'approved' ? 'success' : 'error',
      message: leave.status === 'approved' 
        ? `Your leave request from ${new Date(leave.startDate).toLocaleDateString()} to ${new Date(leave.endDate).toLocaleDateString()} has been approved!`
        : `Your leave request from ${new Date(leave.startDate).toLocaleDateString()} to ${new Date(leave.endDate).toLocaleDateString()} has been rejected.`,
      leaveId: leave._id,
      timestamp: leave.reviewedAt
    }));

    setNotifications(newNotifications);
    
    // Update last checked timestamp
    if (newNotifications.length > 0) {
      localStorage.setItem(`lastNotificationCheck_${user.id}`, now.toISOString());
    }
  };

  // Check notifications on component mount
  useEffect(() => {
    fetchLeavesForNotifications();
  }, []);

  const dismissNotification = (notificationId) => {
    setNotifications(notifications.filter(n => n.id !== notificationId));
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
      const response = await axios.put(`/api/employee/profile/${user.id}`, {
        name: profileForm.name,
        department: profileForm.department,
        position: profileForm.position,
        phone: profileForm.phone,
        profilePicture: profileForm.profilePicture,
        jobDetails: profileForm.jobDetails
        // Salary structure removed - only admin can update
      });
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

  const handleProfilePictureChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileForm({ ...profileForm, profilePicture: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddDocument = async (e) => {
    e.preventDefault();
    if (!newDocument.name || !newDocument.type || !newDocument.url) {
      setMessage('Please fill all document fields');
      return;
    }
    setLoading(true);
    try {
      const response = await axios.post(`/api/employee/documents/${user.id}`, newDocument);
      setDocuments(response.data.documents);
      setNewDocument({ name: '', type: '', url: '' });
      setMessage('Document added successfully!');
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to add document');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteDocument = async (docId) => {
    if (!window.confirm('Are you sure you want to delete this document?')) return;
    setLoading(true);
    try {
      const response = await axios.delete(`/api/employee/documents/${user.id}/${docId}`);
      setDocuments(response.data.documents);
      setMessage('Document deleted successfully!');
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to delete document');
    } finally {
      setLoading(false);
    }
  };

  const calculateNetSalary = () => {
    const basic = profileForm.salaryStructure?.basicSalary || 0;
    const allowances = profileForm.salaryStructure?.allowances || {};
    const deductions = profileForm.salaryStructure?.deductions || {};
    const totalAllowances = (allowances.housing || 0) + (allowances.transport || 0) + 
                           (allowances.medical || 0) + (allowances.other || 0);
    const totalDeductions = (deductions.tax || 0) + (deductions.insurance || 0) + 
                           (deductions.other || 0);
    return basic + totalAllowances - totalDeductions;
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
        <div>
          <h1>Dayflow HRMS</h1>
          <span style={{ fontSize: '14px', opacity: 0.9 }}>
            Role: {user.role === 'admin' ? 'HR / Admin' : 'Employee'}
          </span>
        </div>
        <div className="header-right">
          {notifications.length > 0 && (
            <span style={{
              background: '#ff9800',
              color: 'white',
              padding: '4px 12px',
              borderRadius: '12px',
              fontSize: '12px',
              fontWeight: '600',
              marginRight: '10px'
            }}>
              {notifications.length} New Notification{notifications.length > 1 ? 's' : ''}
            </span>
          )}
          <span>Welcome, {user.name}</span>
          <button onClick={onSignOut} className="signout-btn">Sign Out</button>
        </div>
      </header>

      <div className="dashboard-content">
        <nav className="dashboard-nav">
          {user.role === 'admin' && (
            <button
              onClick={() => window.location.href = '/admin'}
              style={{
                background: '#4caf50',
                color: 'white',
                marginBottom: '15px',
                fontWeight: '600'
              }}
            >
              → Go to HR Dashboard
            </button>
          )}
          <button
            className={activeTab === 'profile' ? 'active' : ''}
            onClick={() => setActiveTab('profile')}
          >
            Profile
          </button>
          {user.role === 'employee' && (
            <>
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
            </>
          )}
          {user.role === 'admin' && (
            <>
              <button
                className={activeTab === 'attendance' ? 'active' : ''}
                onClick={() => setActiveTab('attendance')}
              >
                My Attendance
              </button>
              <button
                className={activeTab === 'leave' ? 'active' : ''}
                onClick={() => setActiveTab('leave')}
              >
                My Leave Requests
              </button>
            </>
          )}
        </nav>

        <div className="dashboard-main">
          {message && (
            <div className={`message ${message.includes('success') ? 'success' : 'error'}`}>
              {message}
            </div>
          )}

          {/* Notifications */}
          {notifications.length > 0 && (
            <div className="notifications-container">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`notification notification-${notification.type}`}
                >
                  <div className="notification-content">
                    <div className="notification-icon">
                      {notification.type === 'success' ? '✓' : '✕'}
                    </div>
                    <div className="notification-message">
                      {notification.message}
                    </div>
                    <button
                      className="notification-close"
                      onClick={() => dismissNotification(notification.id)}
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="tab-content profile-tab">
              <h2>My Profile</h2>
              
              {/* Profile Picture Section */}
              <div className="profile-section">
                <h3 className="section-title">📷 Profile Picture</h3>
                <div className="profile-picture-container">
                  <div className="profile-picture-wrapper">
                    {profileForm.profilePicture ? (
                      <img 
                        src={profileForm.profilePicture} 
                        alt="Profile" 
                        className="profile-picture"
                      />
                    ) : (
                      <div className="profile-picture-placeholder">
                        <span>👤</span>
                        <p>No Photo</p>
                      </div>
                    )}
                  </div>
                  <label className="upload-btn">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProfilePictureChange}
                      style={{ display: 'none' }}
                    />
                    {profileForm.profilePicture ? 'Change Photo' : 'Upload Photo'}
                  </label>
                </div>
              </div>

              {/* Personal Information Section */}
              <div className="profile-section">
                <h3 className="section-title">👤 Personal Information</h3>
                <form onSubmit={handleProfileUpdate} className="profile-form">
                  <div className="form-row">
                    <div className="form-group">
                      <label>Email</label>
                      <input type="email" value={profile.email} disabled />
                    </div>
                    <div className="form-group">
                      <label>Name *</label>
                      <input
                        type="text"
                        value={profileForm.name}
                        onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  {user.employeeId && (
                    <div className="form-group">
                      <label>Employee ID</label>
                      <input type="text" value={user.employeeId} disabled />
                    </div>
                  )}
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
                    {loading ? 'Updating...' : 'Update Personal Info'}
                  </button>
                </form>
              </div>

              {/* Job Details Section */}
              <div className="profile-section">
                <h3 className="section-title">💼 Job Details</h3>
                <form onSubmit={handleProfileUpdate} className="profile-form">
                  <div className="form-row">
                    <div className="form-group">
                      <label>Job Title</label>
                      <input
                        type="text"
                        value={profileForm.jobDetails?.jobTitle || ''}
                        onChange={(e) => setProfileForm({
                          ...profileForm,
                          jobDetails: { ...profileForm.jobDetails, jobTitle: e.target.value }
                        })}
                        placeholder="e.g., Software Developer"
                      />
                    </div>
                    <div className="form-group">
                      <label>Joining Date</label>
                      <input
                        type="date"
                        value={profileForm.jobDetails?.joiningDate ? new Date(profileForm.jobDetails.joiningDate).toISOString().split('T')[0] : ''}
                        onChange={(e) => setProfileForm({
                          ...profileForm,
                          jobDetails: { ...profileForm.jobDetails, joiningDate: e.target.value }
                        })}
                      />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Work Location</label>
                      <input
                        type="text"
                        value={profileForm.jobDetails?.workLocation || ''}
                        onChange={(e) => setProfileForm({
                          ...profileForm,
                          jobDetails: { ...profileForm.jobDetails, workLocation: e.target.value }
                        })}
                        placeholder="e.g., New York Office"
                      />
                    </div>
                    <div className="form-group">
                      <label>Manager</label>
                      <input
                        type="text"
                        value={profileForm.jobDetails?.manager || ''}
                        onChange={(e) => setProfileForm({
                          ...profileForm,
                          jobDetails: { ...profileForm.jobDetails, manager: e.target.value }
                        })}
                        placeholder="Manager's name"
                      />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Employment Type</label>
                      <select
                        value={profileForm.jobDetails?.employmentType || ''}
                        onChange={(e) => setProfileForm({
                          ...profileForm,
                          jobDetails: { ...profileForm.jobDetails, employmentType: e.target.value }
                        })}
                      >
                        <option value="">Select Type</option>
                        <option value="Full-time">Full-time</option>
                        <option value="Part-time">Part-time</option>
                        <option value="Contract">Contract</option>
                        <option value="Intern">Intern</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Work Schedule</label>
                      <input
                        type="text"
                        value={profileForm.jobDetails?.workSchedule || ''}
                        onChange={(e) => setProfileForm({
                          ...profileForm,
                          jobDetails: { ...profileForm.jobDetails, workSchedule: e.target.value }
                        })}
                        placeholder="e.g., 9 AM - 5 PM"
                      />
                    </div>
                  </div>
                  <button type="submit" disabled={loading} className="submit-btn">
                    {loading ? 'Updating...' : 'Update Job Details'}
                  </button>
                </form>
              </div>

              {/* Salary Structure Section - Read Only for Employees */}
              <div className="profile-section">
                <h3 className="section-title">💰 Salary Structure</h3>
                <div style={{ 
                  padding: '15px', 
                  background: '#fff3cd', 
                  borderRadius: '8px', 
                  marginBottom: '20px',
                  border: '1px solid #ffc107'
                }}>
                  <strong>Note:</strong> Salary structure is managed by HR. Contact HR for any updates.
                </div>
                <div className="profile-form">
                  <div className="form-row">
                    <div className="form-group">
                      <label>Basic Salary</label>
                      <input
                        type="number"
                        value={profileForm.salaryStructure?.basicSalary || 0}
                        disabled
                        style={{ background: '#f5f5f5', cursor: 'not-allowed' }}
                      />
                    </div>
                    <div className="form-group">
                      <label>Currency</label>
                      <input
                        type="text"
                        value="INR (₹)"
                        disabled
                        style={{ background: '#f5f5f5', cursor: 'not-allowed' }}
                      />
                    </div>
                  </div>
                  
                  <h4 style={{ marginTop: '20px', marginBottom: '10px', color: '#555' }}>Allowances</h4>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Housing</label>
                      <input
                        type="number"
                        value={profileForm.salaryStructure?.allowances?.housing || 0}
                        disabled
                        style={{ background: '#f5f5f5', cursor: 'not-allowed' }}
                      />
                    </div>
                    <div className="form-group">
                      <label>Transport</label>
                      <input
                        type="number"
                        value={profileForm.salaryStructure?.allowances?.transport || 0}
                        disabled
                        style={{ background: '#f5f5f5', cursor: 'not-allowed' }}
                      />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Medical</label>
                      <input
                        type="number"
                        value={profileForm.salaryStructure?.allowances?.medical || 0}
                        disabled
                        style={{ background: '#f5f5f5', cursor: 'not-allowed' }}
                      />
                    </div>
                    <div className="form-group">
                      <label>Other</label>
                      <input
                        type="number"
                        value={profileForm.salaryStructure?.allowances?.other || 0}
                        disabled
                        style={{ background: '#f5f5f5', cursor: 'not-allowed' }}
                      />
                    </div>
                  </div>

                  <h4 style={{ marginTop: '20px', marginBottom: '10px', color: '#555' }}>Deductions</h4>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Tax</label>
                      <input
                        type="number"
                        value={profileForm.salaryStructure?.deductions?.tax || 0}
                        disabled
                        style={{ background: '#f5f5f5', cursor: 'not-allowed' }}
                      />
                    </div>
                    <div className="form-group">
                      <label>Insurance</label>
                      <input
                        type="number"
                        value={profileForm.salaryStructure?.deductions?.insurance || 0}
                        disabled
                        style={{ background: '#f5f5f5', cursor: 'not-allowed' }}
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Other Deductions</label>
                    <input
                      type="number"
                      value={profileForm.salaryStructure?.deductions?.other || 0}
                      disabled
                      style={{ background: '#f5f5f5', cursor: 'not-allowed' }}
                    />
                  </div>

                  <div className="salary-summary">
                    <div className="summary-item">
                      <strong>Net Salary:</strong>
                      <span className="net-salary">
                        INR (₹) {calculateNetSalary().toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Documents Section */}
              <div className="profile-section">
                <h3 className="section-title">📄 Documents</h3>
                <form onSubmit={handleAddDocument} className="profile-form">
                  <div className="form-row">
                    <div className="form-group">
                      <label>Document Name</label>
                      <input
                        type="text"
                        value={newDocument.name}
                        onChange={(e) => setNewDocument({ ...newDocument, name: e.target.value })}
                        placeholder="e.g., Employment Contract"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Document Type</label>
                      <select
                        value={newDocument.type}
                        onChange={(e) => setNewDocument({ ...newDocument, type: e.target.value })}
                        required
                      >
                        <option value="">Select Type</option>
                        <option value="Contract">Contract</option>
                        <option value="ID">ID Document</option>
                        <option value="Certificate">Certificate</option>
                        <option value="License">License</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Document URL</label>
                    <input
                      type="url"
                      value={newDocument.url}
                      onChange={(e) => setNewDocument({ ...newDocument, url: e.target.value })}
                      placeholder="https://example.com/document.pdf"
                      required
                    />
                  </div>
                  <button type="submit" disabled={loading} className="submit-btn">
                    {loading ? 'Adding...' : 'Add Document'}
                  </button>
                </form>

                {documents.length > 0 && (
                  <div className="documents-list">
                    <h4 style={{ marginTop: '30px', marginBottom: '15px', color: '#555' }}>My Documents</h4>
                    <div className="documents-grid">
                      {documents.map((doc) => (
                        <div key={doc._id} className="document-card">
                          <div className="document-icon">📄</div>
                          <div className="document-info">
                            <strong>{doc.name}</strong>
                            <p>{doc.type}</p>
                            <small>{new Date(doc.uploadDate).toLocaleDateString()}</small>
                          </div>
                          <div className="document-actions">
                            <a href={doc.url} target="_blank" rel="noopener noreferrer" className="view-doc-btn">
                              View
                            </a>
                            <button
                              onClick={() => handleDeleteDocument(doc._id)}
                              className="delete-doc-btn"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'attendance' && (
            <div className="tab-content">
              <h2>Attendance Tracking</h2>
              {user.role === 'employee' && (
                <div className="attendance-actions">
                  <button
                    onClick={handleMarkPresent}
                    disabled={loading}
                    className="mark-present-btn"
                  >
                    {loading ? 'Processing...' : 'Mark Present'}
                  </button>
                </div>
              )}
              {user.role === 'admin' && (
                <div style={{ 
                  padding: '20px', 
                  background: '#fff3cd', 
                  borderRadius: '8px', 
                  marginBottom: '20px',
                  border: '1px solid #ffc107'
                }}>
                  <strong>HR Access:</strong> As HR/Admin, you can view all employee attendance records from the Admin Dashboard.
                </div>
              )}
              <div className="attendance-list">
                <h3>Recent Attendance (Last 7 Days)</h3>
                {attendance.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-state-icon">📅</div>
                    <h3>No Attendance Records Yet</h3>
                    <p>Your attendance history will appear here once you start marking your attendance.</p>
                  </div>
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
              {user.role === 'employee' && (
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
              )}
              {user.role === 'admin' && (
                <div style={{ 
                  padding: '20px', 
                  background: '#fff3cd', 
                  borderRadius: '8px', 
                  marginBottom: '20px',
                  border: '1px solid #ffc107'
                }}>
                  <strong>HR Access:</strong> As HR/Admin, you can approve leave requests from the Admin Dashboard.
                  Switch to the Admin Dashboard to manage all employee leave requests.
                </div>
              )}
              <div className="leave-list">
                <h3>{user.role === 'admin' ? 'My Leave Requests' : 'My Leave Requests'}</h3>
                {leaves.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-state-icon">🏖️</div>
                    <h3>No Leave Requests Yet</h3>
                    <p>You haven't applied for any leave. Use the form above to submit a leave request.</p>
                  </div>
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

