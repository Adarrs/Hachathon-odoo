import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './SignIn.css';

function SignIn({ onSignIn }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [showOTPLogin, setShowOTPLogin] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await axios.post('/api/auth/signin', {
        email,
        password
      });

      if (response.data.user) {
        onSignIn(response.data.user);
        // Navigate based on role
        if (response.data.user.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/employee');
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Sign in failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await axios.post('/api/auth/forgot-password', { email });
      setSuccess(response.data.message + (response.data.otp ? ` (OTP: ${response.data.otp})` : ''));
      setOtpSent(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    const newPassword = e.target.newPassword.value;
    const confirmPassword = e.target.confirmPassword.value;

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      await axios.post('/api/auth/reset-password', {
        email,
        otp,
        newPassword
      });
      setSuccess('Password reset successfully! You can now sign in.');
      setShowForgotPassword(false);
      setOtpSent(false);
      setOtp('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  const handleOTPLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (!otpSent) {
      // Send OTP
      try {
        const response = await axios.post('/api/auth/otp-login', { email });
        setSuccess(response.data.message + (response.data.otp ? ` (OTP: ${response.data.otp})` : ''));
        setOtpSent(true);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to send OTP');
      } finally {
        setLoading(false);
      }
    } else {
      // Verify OTP
      try {
        const response = await axios.post('/api/auth/verify-otp', { email, otp });
        if (response.data.user) {
          onSignIn(response.data.user);
          if (response.data.user.role === 'admin') {
            navigate('/admin');
          } else {
            navigate('/employee');
          }
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Invalid OTP');
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="signin-container">
      <div className="signin-card">
        <h1>Dayflow HRMS</h1>
        <h2>Sign In</h2>
        
        {!showForgotPassword && !showOTPLogin && (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="Enter your email"
              />
            </div>
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Enter your password"
              />
            </div>
            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">{success}</div>}
            <button type="submit" disabled={loading} className="submit-btn">
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
            <div style={{ marginTop: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button
                type="button"
                onClick={() => {
                  setShowForgotPassword(true);
                  setError('');
                  setSuccess('');
                }}
                className="link-btn"
              >
                Forgot Password?
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowOTPLogin(true);
                  setError('');
                  setSuccess('');
                }}
                className="link-btn"
              >
                Login with OTP
              </button>
            </div>
          </form>
        )}

        {showForgotPassword && (
          <div>
            <h3 style={{ marginBottom: '20px', textAlign: 'center' }}>Reset Password</h3>
            {!otpSent ? (
              <form onSubmit={handleForgotPassword}>
                <div className="form-group">
                  <label htmlFor="forgot-email">Email</label>
                  <input
                    type="email"
                    id="forgot-email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="Enter your email"
                  />
                </div>
                {error && <div className="error-message">{error}</div>}
                {success && <div className="success-message">{success}</div>}
                <button type="submit" disabled={loading} className="submit-btn">
                  {loading ? 'Sending OTP...' : 'Send OTP'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForgotPassword(false);
                    setOtpSent(false);
                    setOtp('');
                    setError('');
                    setSuccess('');
                  }}
                  className="link-btn"
                  style={{ width: '100%', marginTop: '10px' }}
                >
                  Back to Sign In
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetPassword}>
                <div className="form-group">
                  <label htmlFor="otp">OTP</label>
                  <input
                    type="text"
                    id="otp"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    required
                    placeholder="Enter 6-digit OTP"
                    maxLength="6"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="newPassword">New Password</label>
                  <input
                    type="password"
                    id="newPassword"
                    name="newPassword"
                    required
                    placeholder="Enter new password"
                    minLength="3"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="confirmPassword">Confirm Password</label>
                  <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    required
                    placeholder="Confirm new password"
                    minLength="3"
                  />
                </div>
                {error && <div className="error-message">{error}</div>}
                {success && <div className="success-message">{success}</div>}
                <button type="submit" disabled={loading} className="submit-btn">
                  {loading ? 'Resetting...' : 'Reset Password'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForgotPassword(false);
                    setOtpSent(false);
                    setOtp('');
                    setError('');
                    setSuccess('');
                  }}
                  className="link-btn"
                  style={{ width: '100%', marginTop: '10px' }}
                >
                  Back to Sign In
                </button>
              </form>
            )}
          </div>
        )}

        {showOTPLogin && (
          <div>
            <h3 style={{ marginBottom: '20px', textAlign: 'center' }}>Login with OTP</h3>
            <form onSubmit={handleOTPLogin}>
              <div className="form-group">
                <label htmlFor="otp-email">Email</label>
                <input
                  type="email"
                  id="otp-email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="Enter your email"
                  disabled={otpSent}
                />
              </div>
              {otpSent && (
                <div className="form-group">
                  <label htmlFor="otp-code">OTP</label>
                  <input
                    type="text"
                    id="otp-code"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    required
                    placeholder="Enter 6-digit OTP"
                    maxLength="6"
                  />
                </div>
              )}
              {error && <div className="error-message">{error}</div>}
              {success && <div className="success-message">{success}</div>}
              <button type="submit" disabled={loading} className="submit-btn">
                {loading ? 'Processing...' : otpSent ? 'Verify OTP' : 'Send OTP'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowOTPLogin(false);
                  setOtpSent(false);
                  setOtp('');
                  setError('');
                  setSuccess('');
                }}
                className="link-btn"
                style={{ width: '100%', marginTop: '10px' }}
              >
                Back to Sign In
              </button>
            </form>
          </div>
        )}

        {!showForgotPassword && !showOTPLogin && (
          <>
            <div className="signin-footer">
              <p>Don't have an account? <Link to="/signup">Sign Up</Link></p>
            </div>
            <div className="demo-credentials">
              <p><strong>Demo Credentials:</strong></p>
              <p>Admin: admin@dayflow.com / admin123</p>
              <p>Employee: employee@dayflow.com / emp123</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default SignIn;

