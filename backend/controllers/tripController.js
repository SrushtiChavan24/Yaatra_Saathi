const Trip = require('../models/Trip');
const User = require('../models/User');

// Create a new trip
const createTrip = async (req, res) => {
  try {
    const {
      userId,
      title,
      participants,
      itinerary,
      status,
      source,
      estimatedCost,
      isEcoFriendly,
      bookings
    } = req.body;

    // Validate required fields
    if (!userId || !title) {
      return res.status(400).json({
        success: false,
        message: 'UserId and title are required'
      });
    }

    // Verify user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Create new trip
    const newTrip = new Trip({
      userId,
      title,
      participants: participants || [],
      itinerary: itinerary || [],
      status: status || 'planned',
      source,
      estimatedCost: estimatedCost || { amount: 0, currency: 'INR' },
      isEcoFriendly: isEcoFriendly || false,
      bookings: bookings || []
    });

    const savedTrip = await newTrip.save();

    // Update user's tripsSummary
    const tripSummary = {
      tripId: savedTrip._id.toString(),
      title: savedTrip.title,
      status: savedTrip.status,
      startDate: savedTrip.itinerary.length > 0 && savedTrip.itinerary[0].date 
        ? savedTrip.itinerary[0].date 
        : new Date(),
      endDate: savedTrip.itinerary.length > 0 && savedTrip.itinerary[savedTrip.itinerary.length - 1].date
        ? savedTrip.itinerary[savedTrip.itinerary.length - 1].date
        : new Date()
    };

    await User.findByIdAndUpdate(
      userId,
      { $push: { tripsSummary: tripSummary } }
    );

    res.status(201).json({
      success: true,
      message: 'Trip created successfully',
      trip: savedTrip
    });
  } catch (error) {
    console.error('Create trip error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating trip',
      error: error.message
    });
  }
};

// Get all trips for a user
const getUserTrips = async (req, res) => {
  try {
    const { userId } = req.params;

    // Verify user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get all trips for the user
    const trips = await Trip.find({ userId })
      .sort({ createdAt: -1 })
      .populate('participants.profileRef', 'username name avatarUrl');

    res.status(200).json({
      success: true,
      count: trips.length,
      trips
    });
  } catch (error) {
    console.error('Get user trips error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching trips',
      error: error.message
    });
  }
};

module.exports = {
  createTrip,
  getUserTrips
};

