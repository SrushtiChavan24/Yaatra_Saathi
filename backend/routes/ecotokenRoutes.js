const express = require('express');
const router = express.Router();
const {
  submitEcoToken,
  getUserSubmissions,
  getPendingSubmissions,
  reviewSubmission,
  getUserEcoTokens,
  convertTokensToWallet,
  getAllUserTokens,
  updateUserTokens
} = require('../controllers/ecotokenController');
const { authenticate, isAdmin } = require('../middleware/auth');

// User routes
router.post('/submit', authenticate, submitEcoToken);
router.get('/user/:userId', authenticate, getUserSubmissions);
router.get('/user/:userId/balance', authenticate, getUserEcoTokens);
router.post('/convert', authenticate, convertTokensToWallet);

// Admin routes
router.get('/admin/pending', authenticate, isAdmin, getPendingSubmissions);
router.post('/admin/review/:submissionId', authenticate, isAdmin, reviewSubmission);
router.get('/admin/all-tokens', authenticate, isAdmin, getAllUserTokens);
router.put('/admin/user/:userId/tokens', authenticate, isAdmin, updateUserTokens);

module.exports = router;

