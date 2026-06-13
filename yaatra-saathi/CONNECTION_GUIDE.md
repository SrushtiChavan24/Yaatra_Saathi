# Frontend-Backend Connection Guide

## ✅ Connection Status

The frontend and backend are now connected! Here's what has been implemented:

### 1. API Service Layer
- **Location**: `src/utils/api.js`
- **Features**:
  - Centralized API configuration
  - Authentication API (register, login, loginOTP)
  - User API (getUser, updateUser)
  - Trip API (createTrip, getUserTrips)
  - Automatic token handling
  - Error handling

### 2. Authentication Utilities
- **Location**: `src/utils/auth.js`
- **Features**:
  - Token management
  - User data storage
  - Authentication state checking

### 3. Connected Pages

#### ✅ Login Page (`src/pages/Login.jsx`)
- Connected to `/api/auth/login` endpoint
- Supports both password and OTP login
- Saves user data on successful login
- Error handling and loading states

#### ✅ Register Page (`src/pages/Register.jsx`)
- Connected to `/api/auth/register` endpoint
- Transforms form data to backend format
- Validates passwords
- Error handling and loading states

#### ✅ Trip Planner (`src/pages/TripPlanner.jsx`)
- Fetches trips from `/api/trips/user/:userId`
- Falls back to mock data if backend unavailable
- Transforms backend trip format to frontend format

## 🚀 How to Test the Connection

### Step 1: Start the Backend
```bash
cd backend
npm start
```
The backend should run on `http://localhost:5000`

### Step 2: Start the Frontend
```bash
cd yaatra-saathi
npm run dev
```
The frontend should run on `http://localhost:5173` (or another port)

### Step 3: Test Registration
1. Navigate to `/register` in your browser
2. Fill out the registration form
3. Submit the form
4. Check the browser console and network tab to see the API call
5. You should be redirected to the login page on success

### Step 4: Test Login
1. Navigate to `/login`
2. Enter your registered username and password
3. Click Login
4. Check the browser console and network tab
5. You should be redirected to `/dashboard` on success

### Step 5: Test Trip Fetching
1. After logging in, navigate to `/planner` (My Trips page)
2. The page should attempt to fetch trips from the backend
3. If you have trips in the database, they will be displayed
4. If not, it will fall back to mock data

## 🔍 How to Verify Connection

### Method 1: Browser Developer Tools
1. Open browser DevTools (F12)
2. Go to **Network** tab
3. Perform actions (login, register, etc.)
4. Look for API calls to `http://localhost:5000/api/*`
5. Check the request/response details

### Method 2: Backend Console
1. Check the backend terminal/console
2. You should see:
  - `MongoDB Connected: [host]`
  - `Database: yaatra_saathi`
   - `Server is running on port 5000`
   - Request logs: `POST /api/auth/login`, etc.

### Method 3: Test API Directly
Use Postman, curl, or Thunder Client to test endpoints:

```bash
# Test root endpoint
curl http://localhost:5000/

# Test registration
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "phone": "9876543210",
    "password": "test123",
    "name": {"first": "Test", "last": "User"}
  }'
```

## 📝 Environment Configuration

### Backend
The backend uses `.env` file (already created):
```
PORT=5000
MONGODB_URI=mongodb+srv://.../yaatra_saathi?retryWrites=true&w=majority&appName=Cluster0
NODE_ENV=development
```

### Frontend
Create a `.env` file in `yaatra-saathi/` directory:
```
VITE_API_URL=http://localhost:5000/api
```

If you don't create this file, it will default to `http://localhost:5000/api`

## 🐛 Troubleshooting

### Issue: CORS Errors
**Solution**: The backend already has universal CORS enabled (`origin: '*'`). If you still see CORS errors, check:
- Backend is running
- Backend CORS configuration in `server.js`

### Issue: API Calls Failing
**Check**:
1. Backend server is running
2. Backend is accessible at `http://localhost:5000`
3. Check browser console for error messages
4. Check backend console for error logs

### Issue: Authentication Not Working
**Check**:
1. User data is being saved to localStorage (check DevTools > Application > Local Storage)
2. Token is being stored correctly
3. API calls include the token in headers

### Issue: Trips Not Loading
**Check**:
1. User is logged in (check localStorage for userData)
2. User ID exists in localStorage
3. Backend has trips for that user
4. Check network tab for API response

## 📊 API Endpoints Summary

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login with username/password |
| POST | `/api/auth/login-otp` | Login with phone/OTP |
| GET | `/api/users/:id` | Get user profile |
| PUT | `/api/users/:id` | Update user profile |
| POST | `/api/trips` | Create new trip |
| GET | `/api/trips/user/:userId` | Get all trips for user |

## 🎯 Next Steps

1. **Add JWT Authentication**: Currently using mock tokens. Implement proper JWT in backend.
2. **Add Protected Routes**: Protect routes that require authentication.
3. **Add Error Boundaries**: Better error handling in React components.
4. **Add Loading States**: More comprehensive loading indicators.
5. **Add Toast Notifications**: Better user feedback for API actions.

