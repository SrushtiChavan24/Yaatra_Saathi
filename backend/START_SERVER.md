# Quick Start Guide - Backend Server

## To Start the Backend Server:

1. **Open a NEW terminal/PowerShell window**

2. **Navigate to the backend directory:**
   ```powershell
   cd "D:\SEM_3\EDI_PROJECT\yaatra saathi demo\backend"
   ```

3. **Start the server:**
   ```powershell
   npm run dev
   ```

4. **You should see:**
   ```
   Server is running on port 5000
   Environment: development
   ✅ MongoDB Connected: ...
   ```

5. **Keep this terminal window open** - the server needs to keep running

6. **Now try logging in again** - it should work!

## Troubleshooting:

- If you see MongoDB connection errors, check your `.env` file has the correct `MONGODB_URI`
- If port 5000 is already in use, change `PORT=5000` to another port in `.env` file
- Make sure you have internet connection for MongoDB Atlas

## To Stop the Server:
Press `Ctrl + C` in the terminal where the server is running

