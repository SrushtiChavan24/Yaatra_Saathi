# Testing Backend Connection

## Quick Test Commands

### 1. Test if Server is Running
```bash
curl http://localhost:5000/
```

Expected response:
```json
{
  "success": true,
  "message": "Yaatra Saathi Backend API",
  "version": "1.0.0"
}
```

### 2. Test Registration Endpoint
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "phone": "9876543210",
    "password": "test123",
    "name": {
      "first": "Test",
      "last": "User"
    },
    "address": {
      "line1": "123 Test St",
      "city": "Pune",
      "state": "Maharashtra",
      "pincode": "411001",
      "country": "India"
    },
    "preferences": {
      "language": "Hindi",
      "currency": "INR",
      "favoriteTravelType": "Adventure"
    }
  }'
```

### 3. Test Login Endpoint
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "password": "test123"
  }'
```

### 4. Test Get User Trips
```bash
# First, register/login to get a user ID, then:
curl http://localhost:5000/api/trips/user/USER_ID_HERE
```

## Using Postman/Thunder Client

1. **Base URL**: `http://localhost:5000/api`
2. **Headers**: 
   - `Content-Type: application/json`
   - `Authorization: Bearer TOKEN` (for protected routes)

3. **Test Endpoints**:
   - `POST /auth/register` - Register new user
   - `POST /auth/login` - Login
   - `POST /auth/login-otp` - OTP login
   - `GET /users/:id` - Get user
   - `PUT /users/:id` - Update user
   - `POST /trips` - Create trip
   - `GET /trips/user/:userId` - Get user trips

## Common Issues

### MongoDB Connection Error
- Check `.env` file exists and has correct `MONGODB_URI`
- Verify database name is `yaatra_saathi` in connection string
- Check internet connection (for MongoDB Atlas)

### Port Already in Use
- Change `PORT` in `.env` file
- Or kill the process using port 5000

### CORS Errors
- Backend has universal CORS enabled
- If still seeing errors, check browser console for details

