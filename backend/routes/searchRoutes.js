const express = require('express');
const router = express.Router();
const { searchFlights, searchTrains, searchBuses } = require('../controllers/searchController');

// Search routes
router.post('/flights', searchFlights);
router.post('/trains', searchTrains);
router.post('/buses', searchBuses);

module.exports = router;

