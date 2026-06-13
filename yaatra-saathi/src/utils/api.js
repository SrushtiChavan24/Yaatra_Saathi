/**
 * API Service Layer
 * Handles all backend API calls for Yaatra Saathi
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Generic API request handler
 */
const apiRequest = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  // Add auth token if available
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || `HTTP error! status: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error('API Error:', error);
    
    // Provide more helpful error messages
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error('Unable to connect to server. Please make sure the backend server is running on http://localhost:5000');
    }
    
    // Re-throw original error if it already has a message
    if (error.message && !error.message.includes('fetch')) {
      throw error;
    }
    
    throw new Error(error.message || 'Network error. Please check your connection and ensure the backend server is running.');
  }
};

/**
 * Authentication API
 */
export const authAPI = {
  // Register a new user
  register: async (userData) => {
    // Transform frontend form data to backend format
    const registerData = {
      username: userData.username,
      email: userData.email,
      phone: userData.phone,
      password: userData.password,
      name: {
        first: userData.firstName,
        middle: userData.middleName,
        last: userData.surname,
      },
      dob: userData.dob,
      gender: userData.gender,
      address: {
        line1: userData.addressLine1,
        line2: userData.addressLine2,
        landmark: userData.landmark,
        city: userData.city,
        state: userData.state,
        pincode: userData.pincode,
        country: 'India',
      },
      preferences: {
        language: userData.language,
        currency: 'INR',
        favoriteTravelType: userData.travelType,
        occupation: userData.occupation,
      },
    };

    return apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(registerData),
    });
  },

  // Login with username/email and password
  login: async (username, password) => {
    return apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  },

  // Login with OTP
  loginOTP: async (phone, otp) => {
    return apiRequest('/auth/login-otp', {
      method: 'POST',
      body: JSON.stringify({ phone, otp }),
    });
  },
};

/**
 * User API
 */
export const userAPI = {
  // Get user by ID
  getUser: async (userId) => {
    return apiRequest(`/users/${userId}`);
  },

  // Update user profile
  updateUser: async (userId, userData) => {
    return apiRequest(`/users/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  },
};

/**
 * Trip API
 */
export const tripAPI = {
  // Create a new trip
  createTrip: async (tripData) => {
    return apiRequest('/trips', {
      method: 'POST',
      body: JSON.stringify(tripData),
    });
  },

  // Get all trips for a user
  getUserTrips: async (userId) => {
    return apiRequest(`/trips/user/${userId}`);
  },
};

/**
 * Recent Activity API
 */
export const activityAPI = {
  // Get recent activities for a user
  getUserActivities: async (userId) => {
    return apiRequest(`/activities/user/${userId}`);
  },

  // Get a single activity by ID
  getActivityById: async (id) => {
    return apiRequest(`/activities/${id}`);
  },

  // Create a recent activity entry
  createActivity: async (activityData) => {
    return apiRequest('/activities', {
      method: 'POST',
      body: JSON.stringify(activityData),
    });
  },
};

/**
 * Booking API
 */
export const bookingAPI = {
  createBooking: async (bookingData) => {
    return apiRequest('/bookings', {
      method: 'POST',
      body: JSON.stringify(bookingData),
    });
  },
  updateBookingStatus: async (bookingId, status) => {
    return apiRequest(`/bookings/${bookingId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  },
};

/**
 * Payment API
 */
export const paymentAPI = {
  createPayment: async (paymentData) => {
    return apiRequest('/payments', {
      method: 'POST',
      body: JSON.stringify(paymentData),
    });
  },
  updatePaymentStatus: async (paymentId, status) => {
    return apiRequest(`/payments/${paymentId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  },
};

/**
 * History API
 */
export const historyAPI = {
  getUserHistory: async (userId, options = {}) => {
    const params = new URLSearchParams();
    if (options.type) params.append('type', options.type);
    if (options.limit) params.append('limit', options.limit);
    if (options.page) params.append('page', options.page);
    return apiRequest(`/history/user/${userId}?${params.toString()}`);
  },
  getWhatsAppHistory: async (userId, options = {}) => {
    const params = new URLSearchParams();
    if (options.phoneNumber) params.append('phoneNumber', options.phoneNumber);
    if (options.limit) params.append('limit', options.limit);
    if (options.page) params.append('page', options.page);
    return apiRequest(`/history/whatsapp/${userId}?${params.toString()}`);
  },
  getChatHistory: async (userId, options = {}) => {
    const params = new URLSearchParams();
    if (options.sessionId) params.append('sessionId', options.sessionId);
    if (options.limit) params.append('limit', options.limit);
    if (options.page) params.append('page', options.page);
    return apiRequest(`/history/chat/${userId}?${params.toString()}`);
  },
  getBookingHistory: async (userId, options = {}) => {
    const params = new URLSearchParams();
    if (options.status) params.append('status', options.status);
    if (options.limit) params.append('limit', options.limit);
    if (options.page) params.append('page', options.page);
    return apiRequest(`/history/bookings/${userId}?${params.toString()}`);
  },
  getPaymentHistory: async (userId, options = {}) => {
    const params = new URLSearchParams();
    if (options.status) params.append('status', options.status);
    if (options.limit) params.append('limit', options.limit);
    if (options.page) params.append('page', options.page);
    return apiRequest(`/history/payments/${userId}?${params.toString()}`);
  },
};

/**
 * WhatsApp API
 */
export const whatsappAPI = {
  sendNotification: async (notificationData) => {
    return apiRequest('/whatsapp/send', {
      method: 'POST',
      body: JSON.stringify(notificationData),
    });
  },
};

/**
 * EcoToken API
 */
export const ecotokenAPI = {
  submitEcoToken: async (data) => {
    return apiRequest('/ecotokens/submit', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  getUserSubmissions: async (userId) => {
    return apiRequest(`/ecotokens/user/${userId}`);
  },
  getUserBalance: async (userId) => {
    return apiRequest(`/ecotokens/user/${userId}/balance`);
  },
  convertToWallet: async (data) => {
    return apiRequest('/ecotokens/convert', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
};

/**
 * Admin API
 */
export const adminAPI = {
  getDashboardStats: async () => {
    return apiRequest('/admin/dashboard/stats');
  },
  getAllUsers: async (params) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/admin/users?${query}`);
  },
  createAdmin: async (data) => {
    return apiRequest('/admin/users/create-admin', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  toggleUserBlock: async (userId, data) => {
    return apiRequest(`/admin/users/${userId}/block`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },
  getPendingSubmissions: async () => {
    return apiRequest('/ecotokens/admin/pending');
  },
  reviewSubmission: async (submissionId, data) => {
    return apiRequest(`/ecotokens/admin/review/${submissionId}`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  getAllUserTokens: async () => {
    return apiRequest('/ecotokens/admin/all-tokens');
  },
  updateUserTokens: async (userId, data) => {
    return apiRequest(`/ecotokens/admin/user/${userId}/tokens`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },
};

export default {
  authAPI,
  userAPI,
  tripAPI,
  activityAPI,
  bookingAPI,
  paymentAPI,
  historyAPI,
  whatsappAPI,
  ecotokenAPI,
  adminAPI,
};

