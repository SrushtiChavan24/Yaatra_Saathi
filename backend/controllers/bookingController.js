const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const User = require('../models/User');
const { sendBookingConfirmation, sendBookingAlert } = require('../services/emailService');

// Create a booking
const createBooking = async (req, res) => {
  try {
    const { userId, items, subtotal, discount = 0, total, couponCode, paymentMethod, paymentId, travelDate } = req.body;

    if (!userId || !items || !total) {
      return res.status(400).json({
        success: false,
        message: 'userId, items, and total are required'
      });
    }

    const bookingId = `BK${Date.now()}${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    const booking = new Booking({
      userId,
      bookingId,
      items,
      subtotal,
      discount,
      total,
      couponCode,
      paymentMethod,
      paymentId,
      travelDate: travelDate ? new Date(travelDate) : undefined,
      status: 'confirmed'
    });

    await booking.save();

    // Send email notifications
    try {
      // Get user email
      const user = await User.findById(userId);
      if (user && user.email) {
        await sendBookingConfirmation(user.email, {
          bookingId,
          items,
          total,
          bookingDate: booking.bookingDate,
          travelDate: booking.travelDate
        });
      }

      // Send alert to admin (if configured)
      const adminEmail = process.env.ADMIN_EMAIL;
      if (adminEmail) {
        await sendBookingAlert(adminEmail, {
          bookingId,
          userId,
          items,
          total
        });
      }
    } catch (emailError) {
      console.error('Email sending error (non-blocking):', emailError);
      // Don't fail the booking if email fails
    }

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      booking
    });
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating booking',
      error: error.message
    });
  }
};

// Update booking status
const updateBookingStatus = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { status } = req.body;

    const booking = await Booking.findOneAndUpdate(
      { bookingId },
      { status },
      { new: true }
    );

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    res.json({
      success: true,
      message: 'Booking status updated',
      booking
    });
  } catch (error) {
    console.error('Update booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating booking',
      error: error.message
    });
  }
};

module.exports = {
  createBooking,
  updateBookingStatus
};

