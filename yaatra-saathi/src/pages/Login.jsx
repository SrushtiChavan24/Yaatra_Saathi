import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../utils/api';
import { useAuth } from '../contexts/AuthContext';
import './Login.css';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  
  // State to toggle between Password mode and OTP mode
  const [isOtpMode, setIsOtpMode] = useState(false);
  
  // State for inputs
  const [credentials, setCredentials] = useState({
    username: '',
    password: '',
    phone: '',
    otp: ''
  });

  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setCredentials({ ...credentials, [e.target.name]: e.target.value });
    setError(''); // Clear error on input change
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      let response;
      
      if (isOtpMode) {
        if (!credentials.otp) {
          setError('Please enter the OTP');
          setLoading(false);
          return;
        }
        response = await authAPI.loginOTP(credentials.phone, credentials.otp);
      } else {
        if (!credentials.username || !credentials.password) {
          setError('Please enter username and password');
          setLoading(false);
          return;
        }
        response = await authAPI.login(credentials.username, credentials.password);
      }

      if (response.success && response.user) {
        // Use AuthContext to login (this will fetch full user profile)
        await login(response.user);
        // Navigate to dashboard
        navigate('/dashboard');
      } else {
        setError(response.message || 'Login failed');
      }
    } catch (err) {
      // Show more helpful error messages
      let errorMessage = err.message || 'An error occurred during login';
      
      // Check if it's a connection error
      if (errorMessage.includes('Unable to connect') || errorMessage.includes('Failed to fetch') || err.message?.includes('fetch')) {
        errorMessage = 'Unable to connect to server. Please make sure the backend server is running on port 5000.';
      }
      
      setError(errorMessage);
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  const sendOtp = async () => {
    if (credentials.phone.length !== 10) {
      alert("Please enter a valid 10-digit phone number.");
      return;
    }

    try {
      // For now, we'll just set OTP sent state
      // In production, this would call an API endpoint to send OTP
      setOtpSent(true);
      alert(`OTP sent to ${credentials.phone}. For testing, use OTP: 123456`);
    } catch (err) {
      alert('Failed to send OTP. Please try again.');
      console.error('OTP send error:', err);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>{isOtpMode ? "Login via OTP" : "Login"}</h2>
        
        <form onSubmit={handleLogin}>
          {/* USERNAME & PASSWORD MODE */}
          {!isOtpMode && (
            <>
              <div className="form-group">
                <label>Username</label>
                <input 
                  type="text" 
                  name="username" 
                  placeholder="Enter Username" 
                  value={credentials.username}
                  onChange={handleChange}
                  required 
                />
              </div>
              <div className="form-group">
                <label>Password</label>
                <input 
                  type="password" 
                  name="password" 
                  placeholder="Enter Password" 
                  value={credentials.password}
                  onChange={handleChange}
                  required 
                />
              </div>
              <p className="forgot-text" onClick={() => setIsOtpMode(true)}>
                Forgot Password? Login via Phone
              </p>
            </>
          )}

          {/* OTP MODE */}
          {isOtpMode && (
            <>
              <div className="form-group">
                <label>Phone Number</label>
                <div className="phone-input-group">
                  <input 
                    type="tel" 
                    name="phone" 
                    placeholder="9876543210" 
                    maxLength="10"
                    value={credentials.phone}
                    onChange={handleChange}
                  />
                  <button type="button" className="small-btn" onClick={sendOtp} disabled={otpSent}>
                    {otpSent ? "Sent" : "Get OTP"}
                  </button>
                </div>
              </div>
              
              {otpSent && (
                <div className="form-group">
                  <label>Enter OTP</label>
                  <input 
                    type="text" 
                    name="otp" 
                    placeholder="XXXX" 
                    value={credentials.otp}
                    onChange={handleChange}
                    required 
                  />
                </div>
              )}
              
              <p className="forgot-text" onClick={() => setIsOtpMode(false)}>
                Back to Username Login
              </p>
            </>
          )}

          {error && <div className="error-message" style={{color: 'red', marginBottom: '10px', fontSize: '14px'}}>{error}</div>}
          <button type="submit" className="primary-btn" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="auth-footer">
          <p>New to Yaatra Saathi? <Link to="/register">Register Here</Link></p>
        </div>
      </div>
    </div>
  );
};

export default Login;