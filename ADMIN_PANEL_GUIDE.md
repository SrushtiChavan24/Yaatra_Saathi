# Admin Panel Guide

## 📍 Admin Panel Location

Your admin panel is accessible at:
- **URL**: `http://localhost:5173/admin` (or your frontend URL + `/admin`)
- **Route**: Defined in `yaatra-saathi/src/App.jsx` at line 78

## 🔐 Access Requirements

To access the admin panel:
1. You must be logged in as a user
2. Your user account must have `isAdmin: true` set in the database

## 🛠️ How to Create an Admin User

### Option 1: Using MongoDB directly
```javascript
// Connect to MongoDB and run:
db.users.updateOne(
  { email: "your-email@example.com" },
  { $set: { isAdmin: true } }
)
```

### Option 2: Using Admin API (if you have access)
```bash
POST /api/admin/users/create-admin
{
  "username": "admin",
  "email": "admin@yaatrasaathi.com",
  "password": "securepassword",
  "phone": "+911234567890"
}
```

### Option 3: Update existing user via API
```bash
# First, login as the user to get token
POST /api/auth/login
{
  "email": "user@example.com",
  "password": "password"
}

# Then update user to admin (requires admin middleware)
PUT /api/admin/users/:userId/block
# Or manually update in database
```

## 📋 Admin Panel Features

The admin panel (`/admin`) provides access to:

1. **User Management** (`/admin/users`)
   - View all users
   - Block/unblock users
   - Create admin users

2. **Content Management**
   - View flagged content
   - Review and moderate content

3. **Booking Management**
   - View all bookings
   - Update booking status
   - View booking analytics

4. **Payment Management**
   - View all payments
   - Process refunds
   - View payment analytics

5. **EcoToken Management**
   - Review EcoToken submissions
   - Approve/reject requests

## 🔧 Admin API Endpoints

All admin endpoints are prefixed with `/api/admin`:

- `GET /api/admin/users` - Get all users
- `POST /api/admin/users/create-admin` - Create admin user
- `PUT /api/admin/users/:userId/block` - Block/unblock user
- `GET /api/admin/content/flagged` - Get flagged content
- `GET /api/admin/bookings` - Get all bookings
- `GET /api/admin/payments` - Get all payments
- `GET /api/admin/ecotokens` - Get all EcoToken requests

## 🚀 Quick Setup

1. **Start the backend server:**
   ```bash
   cd backend
   npm start
   ```

2. **Start the frontend:**
   ```bash
   cd yaatra-saathi
   npm run dev
   ```

3. **Create admin user in MongoDB:**
   ```bash
   # Using MongoDB shell or Compass
   use yaatra_saathi
   db.users.updateOne(
     { email: "admin@yaatrasaathi.com" },
     { $set: { isAdmin: true } }
   )
   ```

4. **Login and navigate to `/admin`**

## 📝 Notes

- Admin routes are protected by authentication middleware
- Admin panel UI is located in `yaatra-saathi/src/pages/AdimDashboard.jsx` (note: typo in filename)
- Admin routes backend is in `backend/routes/adminRoutes.js`
- Admin controller is in `backend/controllers/adminController.js`

## 🔒 Security

- Always use strong passwords for admin accounts
- Regularly review admin access logs
- Consider implementing role-based access control (RBAC) for production

