const Payment = require('../models/Payment');
const Booking = require('../models/Booking');
const User = require('../models/User');
const { sendPaymentConfirmationEmail } = require('../services/emailService');

// Create a payment record
const createPayment = async (req, res) => {
  try {
    const { userId, bookingId, amount, paymentMethod, paymentDetails, transactionId } = req.body;

    if (!userId || !amount || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: 'userId, amount, and paymentMethod are required'
      });
    }

    const paymentId = `PAY${Date.now()}${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    const payment = new Payment({
      userId,
      paymentId,
      bookingId,
      amount,
      paymentMethod,
      paymentDetails,
      transactionId: transactionId || paymentId,
      status: 'success'
    });

    await payment.save();

    // Update booking with payment ID if provided
    if (bookingId) {
      await Booking.findOneAndUpdate(
        { bookingId },
        { paymentId: payment.paymentId, status: 'confirmed' }
      );
    }

    // Send payment confirmation email
    try {
      const user = await User.findById(userId);
      if (user && user.email) {
        await sendPaymentConfirmationEmail(user, {
          paymentId: payment.paymentId,
          amount,
          bookingId: bookingId || null,
          paymentMethod,
          transactionId: payment.transactionId
        });
      }
    } catch (emailError) {
      console.error('Email sending error (non-blocking):', emailError);
    }

    res.status(201).json({
      success: true,
      message: 'Payment recorded successfully',
      payment
    });
  } catch (error) {
    console.error('Create payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Error recording payment',
      error: error.message
    });
  }
};

// Update payment status
const updatePaymentStatus = async (req, res) => {
  try {
    const { paymentId } = req.params;
    const { status, failureReason, refundAmount } = req.body;

    const updateData = { status };
    if (failureReason) updateData.failureReason = failureReason;
    if (refundAmount) {
      updateData.refundAmount = refundAmount;
      updateData.refundDate = new Date();
    }

    const payment = await Payment.findOneAndUpdate(
      { paymentId },
      updateData,
      { new: true }
    );

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    res.json({
      success: true,
      message: 'Payment status updated',
      payment
    });
  } catch (error) {
    console.error('Update payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating payment',
      error: error.message
    });
  }
};

module.exports = {
  createPayment,
  updatePaymentStatus
};

