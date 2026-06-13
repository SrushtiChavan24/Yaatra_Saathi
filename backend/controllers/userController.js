const User = require('../models/User');
const { sendWalletTopupEmail } = require('../services/emailService');

// Get user by ID
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id)
      .select('-password')
      .populate('tripsSummary.tripId');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      user
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user',
      error: error.message
    });
  }
};

// Update user profile
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Remove password from update data if present
    delete updateData.password;

    // Check if wallet balance is being updated (for top-up detection)
    let oldBalance = 0;
    let isWalletTopup = false;
    if (updateData.wallet && updateData.wallet.balance !== undefined) {
      const existingUser = await User.findById(id);
      if (existingUser) {
        oldBalance = existingUser.wallet?.balance || 0;
        const newBalance = updateData.wallet.balance;
        // Detect if this is a top-up (balance increased)
        if (newBalance > oldBalance) {
          isWalletTopup = true;
        }
      }
    }

    // Handle nested objects properly
    if (updateData.name) {
      updateData.name = { ...updateData.name };
    }
    if (updateData.address) {
      updateData.address = { ...updateData.address };
    }
    if (updateData.preferences) {
      updateData.preferences = { ...updateData.preferences };
    }
    if (updateData.ecoTokens) {
      updateData.ecoTokens = { ...updateData.ecoTokens };
  }
  if (updateData.wallet) {
    updateData.wallet = { ...updateData.wallet };
    }

    // Convert date strings to Date objects
    if (updateData.dob) {
      updateData.dob = new Date(updateData.dob);
    }

    const user = await User.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Send wallet top-up email if detected (non-blocking)
    if (isWalletTopup && user.email) {
      try {
        const addedAmount = user.wallet.balance - oldBalance;
        await sendWalletTopupEmail(user, {
          addedAmount,
          newBalance: user.wallet.balance
        });
      } catch (emailError) {
        console.error('Email sending error (non-blocking):', emailError);
        // Don't fail user update if email fails
      }
    }

    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      user
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating user',
      error: error.message
    });
  }
};

module.exports = {
  getUserById,
  updateUser
};

