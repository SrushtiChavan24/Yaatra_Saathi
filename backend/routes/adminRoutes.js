const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getAllUsers,
  createAdmin,
  toggleUserBlock,
  getFlaggedContent,
  getAllBookings,
  getAllPayments
} = require('../controllers/adminController');
const {
  getAllItems,
  createItem,
  updateItem,
  deleteItem
} = require('../controllers/dataController');
const {
  getPendingSubmissions,
  reviewSubmission,
  getAllUserTokens
} = require('../controllers/ecotokenController');
const { authenticate, isAdmin } = require('../middleware/auth');

// All admin routes require authentication and admin role
router.use(authenticate);
router.use(isAdmin);

// Dashboard stats
router.get('/stats', getDashboardStats);
router.get('/dashboard/stats', getDashboardStats);

// User management
router.get('/users', getAllUsers);
router.post('/users/create-admin', createAdmin);
router.put('/users/:userId/block', toggleUserBlock);

// Content management
router.get('/content/flagged', getFlaggedContent);

// Data CRUD operations (Flights, Hotels, Trains, Buses, Destinations)
router.get('/data/:type', getAllItems);
router.post('/data/:type', createItem);
router.put('/data/:type/:id', updateItem);
router.delete('/data/:type/:id', deleteItem);

// Bookings and payments
router.get('/bookings', getAllBookings);
router.get('/payments', getAllPayments);

// EcoToken management
router.get('/ecotokens', getPendingSubmissions);
router.get('/ecotokens/all', getPendingSubmissions);
router.put('/ecotokens/:submissionId/review', reviewSubmission);
router.get('/ecotokens/users', getAllUserTokens);

module.exports = router;

