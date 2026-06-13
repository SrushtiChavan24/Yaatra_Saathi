const RecentActivity = require('../models/RecentActivity');

// Create a recent activity entry for a user
const createRecentActivity = async (req, res) => {
  try {
    const data = req.body;
    if (!data.userId || !data.title) {
      return res.status(400).json({
        success: false,
        message: 'userId and title are required',
      });
    }

    const activity = await RecentActivity.create(data);

    res.status(201).json({
      success: true,
      activity,
    });
  } catch (error) {
    console.error('Create recent activity error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating recent activity',
      error: error.message,
    });
  }
};

// Get all recent activities for a user
const getUserRecentActivities = async (req, res) => {
  try {
    const { userId } = req.params;

    const activities = await RecentActivity
      .find({ userId })
      .sort({ createdAt: -1 })
      .limit(50);

    res.status(200).json({
      success: true,
      activities,
    });
  } catch (error) {
    console.error('Get recent activities error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching recent activities',
      error: error.message,
    });
  }
};

// Get a single recent activity by ID
const getRecentActivityById = async (req, res) => {
  try {
    const { id } = req.params;
    const activity = await RecentActivity.findById(id);

    if (!activity) {
      return res.status(404).json({
        success: false,
        message: 'Activity not found',
      });
    }

    res.status(200).json({
      success: true,
      activity,
    });
  } catch (error) {
    console.error('Get recent activity error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching activity',
      error: error.message,
    });
  }
};

module.exports = {
  createRecentActivity,
  getUserRecentActivities,
  getRecentActivityById,
};


