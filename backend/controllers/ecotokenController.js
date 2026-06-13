const { EcoTokenSubmission, UserEcoToken } = require('../models/EcoToken');
const User = require('../models/User');

// Submit EcoToken request
const submitEcoToken = async (req, res) => {
  try {
    const { userId, submissionType, title, description, location, date, tokensRequested, evidence } = req.body;

    if (!userId || !title || !description || !tokensRequested) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }

    const submission = new EcoTokenSubmission({
      userId,
      submissionType: submissionType || 'other',
      title,
      description,
      location,
      date: date || new Date(),
      tokensRequested,
      evidence,
      status: 'pending'
    });

    await submission.save();

    res.status(201).json({
      success: true,
      message: 'EcoToken submission created successfully',
      submission
    });
  } catch (error) {
    console.error('Error submitting EcoToken:', error);
    res.status(500).json({
      success: false,
      message: 'Error submitting EcoToken request',
      error: error.message
    });
  }
};

// Get user's EcoToken submissions
const getUserSubmissions = async (req, res) => {
  try {
    const { userId } = req.params;
    const submissions = await EcoTokenSubmission.find({ userId })
      .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      submissions
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching submissions',
      error: error.message
    });
  }
};

// Get all pending submissions (admin)
const getPendingSubmissions = async (req, res) => {
  try {
    const submissions = await EcoTokenSubmission.find({ status: 'pending' })
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      submissions
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching pending submissions',
      error: error.message
    });
  }
};

// Review submission (admin)
const reviewSubmission = async (req, res) => {
  try {
    const { submissionId } = req.params;
    const { status, tokensAwarded, reviewNotes, reviewedBy } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status'
      });
    }

    const submission = await EcoTokenSubmission.findById(submissionId);
    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found'
      });
    }

    submission.status = status;
    submission.reviewedBy = reviewedBy;
    submission.reviewedAt = new Date();
    submission.reviewNotes = reviewNotes;

    if (status === 'approved' && tokensAwarded) {
      submission.tokensAwarded = tokensAwarded;
      
      // Add tokens to user's account
      let userTokens = await UserEcoToken.findOne({ userId: submission.userId });
      if (!userTokens) {
        userTokens = new UserEcoToken({
          userId: submission.userId,
          totalTokens: 0
        });
      }

      userTokens.totalTokens += tokensAwarded;
      userTokens.tokensEarned += tokensAwarded;
      userTokens.history.push({
        type: 'awarded',
        amount: tokensAwarded,
        description: `Approved: ${submission.title}`,
        submissionId: submission._id
      });

      await userTokens.save();
    }

    await submission.save();

    res.json({
      success: true,
      message: 'Submission reviewed successfully',
      submission
    });
  } catch (error) {
    console.error('Error reviewing submission:', error);
    res.status(500).json({
      success: false,
      message: 'Error reviewing submission',
      error: error.message
    });
  }
};

// Get user's EcoToken balance
const getUserEcoTokens = async (req, res) => {
  try {
    const { userId } = req.params;
    let userTokens = await UserEcoToken.findOne({ userId });
    
    if (!userTokens) {
      userTokens = new UserEcoToken({
        userId,
        totalTokens: 0
      });
      await userTokens.save();
    }

    res.json({
      success: true,
      tokens: userTokens
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching user tokens',
      error: error.message
    });
  }
};

// Convert EcoTokens to wallet money
const convertTokensToWallet = async (req, res) => {
  try {
    const { userId, tokensToConvert } = req.body;

    if (!userId || !tokensToConvert || tokensToConvert <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid conversion request'
      });
    }

    let userTokens = await UserEcoToken.findOne({ userId });
    if (!userTokens) {
      return res.status(404).json({
        success: false,
        message: 'User tokens not found'
      });
    }

    if (userTokens.totalTokens < tokensToConvert) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient tokens'
      });
    }

    // 1 token = ₹1
    const conversionRate = userTokens.conversionRate || 1;
    const walletAmount = tokensToConvert / conversionRate;

    // Update tokens
    userTokens.totalTokens -= tokensToConvert;
    userTokens.tokensConverted += tokensToConvert;
    userTokens.history.push({
      type: 'converted',
      amount: tokensToConvert,
      description: `Converted ${tokensToConvert} tokens to ₹${walletAmount.toFixed(2)}`
    });
    await userTokens.save();

    // Update user wallet
    const user = await User.findById(userId);
    if (user) {
      if (!user.wallet) {
        user.wallet = { balance: 0 };
      }
      user.wallet.balance = (user.wallet.balance || 0) + walletAmount;
      await user.save();
    }

    res.json({
      success: true,
      message: 'Tokens converted successfully',
      tokensConverted: tokensToConvert,
      walletAmount: walletAmount,
      remainingTokens: userTokens.totalTokens
    });
  } catch (error) {
    console.error('Error converting tokens:', error);
    res.status(500).json({
      success: false,
      message: 'Error converting tokens',
      error: error.message
    });
  }
};

// Admin: Get all EcoToken submissions
const getAllEcoTokens = async (req, res) => {
  try {
    const { status = '' } = req.query;
    const query = status ? { status } : {};
    
    const submissions = await EcoTokenSubmission.find(query)
      .populate('userId', 'name email username')
      .populate('reviewedBy', 'name email')
      .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      submissions
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching EcoToken submissions',
      error: error.message
    });
  }
};

// Admin: Update EcoToken status
const updateEcoTokenStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, tokensAwarded, reviewNotes, reviewedBy } = req.body;

    const submission = await EcoTokenSubmission.findById(id);
    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found'
      });
    }

    submission.status = status;
    if (reviewedBy) submission.reviewedBy = reviewedBy;
    submission.reviewedAt = new Date();
    if (reviewNotes) submission.reviewNotes = reviewNotes;

    if (status === 'approved' && tokensAwarded) {
      submission.tokensAwarded = tokensAwarded;
      
      // Add tokens to user's account
      let userTokens = await UserEcoToken.findOne({ userId: submission.userId });
      if (!userTokens) {
        userTokens = new UserEcoToken({
          userId: submission.userId,
          totalTokens: 0
        });
      }

      userTokens.totalTokens += tokensAwarded;
      userTokens.tokensEarned = (userTokens.tokensEarned || 0) + tokensAwarded;
      if (!userTokens.history) userTokens.history = [];
      userTokens.history.push({
        type: 'awarded',
        amount: tokensAwarded,
        description: `Approved: ${submission.title}`,
        submissionId: submission._id
      });

      await userTokens.save();
    }

    await submission.save();

    res.json({
      success: true,
      message: 'EcoToken status updated successfully',
      submission
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating EcoToken status',
      error: error.message
    });
  }
};

// Admin: Get all user tokens
const getAllUserTokens = async (req, res) => {
  try {
    const tokens = await UserEcoToken.find()
      .populate('userId', 'name email')
      .sort({ totalTokens: -1 });
    
    res.json({
      success: true,
      tokens
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching user tokens',
      error: error.message
    });
  }
};

// Admin: Update user tokens
const updateUserTokens = async (req, res) => {
  try {
    const { userId } = req.params;
    const { tokens, action, reason } = req.body; // action: 'add' or 'deduct'

    let userTokens = await UserEcoToken.findOne({ userId });
    if (!userTokens) {
      userTokens = new UserEcoToken({
        userId,
        totalTokens: 0
      });
    }

    if (action === 'add') {
      userTokens.totalTokens += tokens;
      userTokens.tokensEarned += tokens;
      userTokens.history.push({
        type: 'awarded',
        amount: tokens,
        description: reason || 'Admin adjustment'
      });
    } else if (action === 'deduct') {
      if (userTokens.totalTokens < tokens) {
        return res.status(400).json({
          success: false,
          message: 'Insufficient tokens to deduct'
        });
      }
      userTokens.totalTokens -= tokens;
      userTokens.tokensSpent += tokens;
      userTokens.history.push({
        type: 'spent',
        amount: tokens,
        description: reason || 'Admin adjustment'
      });
    }

    await userTokens.save();

    res.json({
      success: true,
      message: 'User tokens updated successfully',
      tokens: userTokens
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating user tokens',
      error: error.message
    });
  }
};

module.exports = {
  submitEcoToken,
  getUserSubmissions,
  getPendingSubmissions,
  reviewSubmission,
  getUserEcoTokens,
  convertTokensToWallet,
  getAllUserTokens,
  updateUserTokens,
  getAllEcoTokens,
  updateEcoTokenStatus
};

