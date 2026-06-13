import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../utils/api';
import { useAuth } from '../contexts/AuthContext';
import './Register.css';

const Register = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    firstName: '',
    middleName: '',
    surname: '',
    phone: '',
    email: '',
    gender: '',
    addressLine1: '',
    addressLine2: '',
    landmark: '',
    city: '',
    state: '',
    pincode: '',
    age: '',
    dob: '',
    occupation: '',
    travelType: '',
    language: '',
    username: '',
    password: '',
    confirmPassword: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError(''); // Clear error on input change
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match!");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters long");
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await authAPI.register(formData);
      
      if (response.success && response.user) {
        // Auto-login after registration
        await login(response.user);
        alert('Registration successful! Welcome to Yaatra Saathi!');
        navigate('/dashboard');
      } else {
        setError(response.message || 'Registration failed');
      }
    } catch (err) {
      setError(err.message || 'An error occurred during registration');
      console.error('Registration error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-container">
      <div className="register-card">
        <h2>Create Account</h2>
        <form onSubmit={handleSubmit}>
          
          {/* Personal Info Section */}
          <div className="form-section">
            <h3>Personal Information</h3>
            <div className="row-3">
              <input type="text" name="firstName" placeholder="First Name" onChange={handleChange} required />
              <input type="text" name="middleName" placeholder="Middle Name" onChange={handleChange} />
              <input type="text" name="surname" placeholder="Surname" onChange={handleChange} required />
            </div>
            <div className="row-2">
              <input type="tel" name="phone" placeholder="Phone Number" onChange={handleChange} required />
              <input type="email" name="email" placeholder="Email ID" onChange={handleChange} required />
            </div>
            <div className="row-3">
              <select name="gender" onChange={handleChange} required>
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Others">Others</option>
              </select>
              <input type="number" name="age" placeholder="Age" onChange={handleChange} required />
              <input type="date" name="dob" onChange={handleChange} required />
            </div>
          </div>

          {/* Address Section */}
          <div className="form-section">
            <h3>Address Details</h3>
            <input type="text" name="addressLine1" placeholder="Address Line 1" onChange={handleChange} required />
            <input type="text" name="addressLine2" placeholder="Address Line 2" onChange={handleChange} />
            <div className="row-2">
              <input type="text" name="landmark" placeholder="Landmark" onChange={handleChange} />
              <input type="text" name="city" placeholder="City" onChange={handleChange} required />
            </div>
            <div className="row-2">
              <input type="text" name="state" placeholder="State" onChange={handleChange} required />
              <input type="text" name="pincode" placeholder="Pincode" onChange={handleChange} required />
            </div>
          </div>

          {/* Preferences Section */}
          <div className="form-section">
            <h3>Preferences & Work</h3>
            <div className="row-2">
              <input type="text" name="occupation" placeholder="Occupation" onChange={handleChange} />
              <select name="language" onChange={handleChange} required>
                <option value="">Preferred Language</option>
                <option value="Hindi">Hindi</option>
                <option value="Marathi">Marathi</option>
              </select>
            </div>
            <label className="sub-label">Favorite Travel Type:</label>
            <select name="travelType" onChange={handleChange} required>
              <option value="">Select Travel Type</option>
              <option value="Adventure">Adventure</option>
              <option value="Treks">Treks</option>
              <option value="Nature">Nature</option>
              <option value="Spiritual">Spiritual</option>
              <option value="Cultural">Cultural</option>
              <option value="Historical">Historical</option>
              <option value="Food">Food</option>
              <option value="Others">Others</option>
            </select>
          </div>

          {/* Account Credentials Section */}
          <div className="form-section">
            <h3>Account Security</h3>
            <input type="text" name="username" placeholder="Create Username" onChange={handleChange} required />
            <div className="row-2">
              <input type="password" name="password" placeholder="Create Password" onChange={handleChange} required />
              <input type="password" name="confirmPassword" placeholder="Confirm Password" onChange={handleChange} required />
            </div>
          </div>

          {error && <div className="error-message" style={{color: 'red', marginBottom: '15px', fontSize: '14px', textAlign: 'center'}}>{error}</div>}
          <button type="submit" className="register-btn" disabled={loading}>
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Register;