# Quick Setup Guide

## Step 1: Create .env File

Create a `.env` file in the `backend` directory with the following content:

```
PORT=5000
MONGODB_URI=mongodb+srv://goskishrisha_db_user:shrisha@cluster0.x6o9mvn.mongodb.net/yaatra_saathi?retryWrites=true&w=majority&appName=Cluster0
NODE_ENV=development
HOTELBEDS_API_KEY=67f61e66262de65d9c484183b4d98014
HOTELBEDS_API_SECRET=<paste the Hotelbeds API secret from https://developer.hotelbeds.com/dashboard/myapikeys>
HOTELBEDS_API_URL=https://api.test.hotelbeds.com/hotel-api/1.0/hotels
```

**Important:** The database name `yaatra_saathi` is specified in the connection string.

## Step 2: Install Dependencies (if not already done)

```bash
npm install
```

## Step 3: Start the Server

For development (with auto-reload):
```bash
npm run dev
```

For production:
```bash
npm start
```

The server will start on `http://localhost:5000` by default.

## Step 4: Test the API

You can test the root endpoint:
```bash
curl http://localhost:5000/
```

Or use Postman/Thunder Client to test the API endpoints.

## API Base URL

All API endpoints are prefixed with `/api`:
- Authentication: `http://localhost:5000/api/auth`
- Users: `http://localhost:5000/api/users`
- Trips: `http://localhost:5000/api/trips`

