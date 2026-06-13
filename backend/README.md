# Yaatra Saathi Backend API

A robust Node.js/Express backend for the Yaatra Saathi travel application.

## Tech Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **dotenv** - Environment configuration
- **CORS** - Cross-origin resource sharing
- **body-parser** - Request body parsing

## Project Structure

```
backend/
├── config/
│   └── database.js          # MongoDB connection configuration
├── controllers/
│   ├── authController.js    # Authentication logic
│   ├── userController.js    # User management logic
│   └── tripController.js    # Trip management logic
├── models/
│   ├── User.js             # User schema
│   ├── Trip.js             # Trip schema
│   ├── ChatLog.js          # Chat log schema
│   └── Flight.js           # Flight schema
├── routes/
│   ├── authRoutes.js       # Authentication routes
│   ├── userRoutes.js       # User routes
│   └── tripRoutes.js       # Trip routes
├── server.js               # Entry point
├── package.json
└── .env                    # Environment variables (create from .env.example)
```

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment**
  - Copy `.env.example` to `.env`
  - Update MongoDB connection string if needed
  - The database name is set to `yaatra_saathi`

3. **Start Development Server**
   ```bash
   npm run dev
   ```
   This will start the server with nodemon for auto-reload.

4. **Start Production Server**
   ```bash
   npm start
   ```

## API Endpoints

### Authentication Routes (`/api/auth`)

- **POST** `/register` - Register a new user
  - Body: `{ username, email, phone, password, name, address, preferences, dob, gender }`
  
- **POST** `/login` - Login with username/email and password
  - Body: `{ username/email, password }`
  
- **POST** `/login-otp` - Login with phone number and OTP (mock)
  - Body: `{ phone, otp }`

### User Routes (`/api/users`)

- **GET** `/:id` - Get user profile by ID
- **PUT** `/:id` - Update user profile

### Trip Routes (`/api/trips`)

- **POST** `/` - Create a new trip
  - Body: `{ userId, title, participants, itinerary, status, source, estimatedCost, isEcoFriendly, bookings }`
  
- **GET** `/user/:userId` - Get all trips for a user

## Database Collections

- `user` - User profiles and preferences
- `trips` - Trip plans and itineraries
- `chat_logs` - AI chat conversation logs
- `flights` - Flight booking information

## Features

- ✅ RESTful API architecture
- ✅ MVC pattern implementation
- ✅ Universal CORS support
- ✅ Comprehensive error handling
- ✅ MongoDB integration with Mongoose
- ✅ Nested object support in schemas
- ✅ Automatic timestamps
- ✅ User authentication (basic)
- ✅ Trip management
- ✅ Profile management

## Notes

- Password hashing is not implemented (use bcrypt in production)
- OTP verification is mocked (integrate with SMS service in production)
- All timestamps are automatically managed by Mongoose

