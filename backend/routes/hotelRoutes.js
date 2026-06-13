const express = require('express');
const router = express.Router();
const hotelController = require('../controllers/hotelController');

// POST /api/hotels/search
router.post('/search', hotelController.searchHotels);

module.exports = router;
