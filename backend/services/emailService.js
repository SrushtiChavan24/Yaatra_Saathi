const nodemailer = require('nodemailer');
require('dotenv').config();

// Create reusable transporter object using SMTP transport
const createTransporter = () => {
  // Use environment variables or default to Gmail
  const emailConfig = {
    host: process.env.SMTP_HOST || process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || process.env.EMAIL_PORT || '587', 10),
    secure: process.env.SMTP_SECURE === 'true' || process.env.EMAIL_SECURE === 'true' || false, // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER || process.env.EMAIL_USER || process.env.GMAIL_USER,
      pass: process.env.SMTP_PASS || process.env.EMAIL_PASS || process.env.GMAIL_APP_PASSWORD
    }
  };

  // If no credentials provided, use a test account (won't send real emails)
  if (!emailConfig.auth.user || !emailConfig.auth.pass) {
    console.warn('⚠️  Email credentials not configured. Using test account (emails won\'t be sent).');
    console.warn('   Set SMTP_USER and SMTP_PASS (or EMAIL_USER and EMAIL_PASS) in .env file to enable email sending.');
    return nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      auth: {
        user: 'test@ethereal.email',
        pass: 'test'
      }
    });
  }

  return nodemailer.createTransport(emailConfig);
};

const transporter = createTransporter();

/**
 * Send booking confirmation email
 */
const sendBookingConfirmation = async (userEmail, bookingDetails) => {
  try {
    const { bookingId, items, total, bookingDate, travelDate } = bookingDetails;
    
    const itemsList = items.map(item => 
      `- ${item.title} (${item.type}) - ₹${item.price.toLocaleString()} x ${item.quantity}`
    ).join('\n');

    const mailOptions = {
      from: process.env.MAIL_FROM || `"Yaatra Saathi" <${process.env.SMTP_USER || process.env.EMAIL_USER || 'noreply@yaatrasaathi.com'}>`,
      to: userEmail,
      subject: `Booking Confirmation - ${bookingId}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #4CAF50; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
            .content { background: #f9f9f9; padding: 20px; border-radius: 0 0 5px 5px; }
            .booking-details { background: white; padding: 15px; margin: 15px 0; border-radius: 5px; }
            .item { padding: 10px; border-bottom: 1px solid #eee; }
            .total { font-size: 18px; font-weight: bold; color: #4CAF50; margin-top: 15px; }
            .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎉 Booking Confirmed!</h1>
            </div>
            <div class="content">
              <p>Dear Customer,</p>
              <p>Thank you for booking with Yaatra Saathi! Your booking has been confirmed.</p>
              
              <div class="booking-details">
                <h2>Booking Details</h2>
                <p><strong>Booking ID:</strong> ${bookingId}</p>
                <p><strong>Booking Date:</strong> ${new Date(bookingDate).toLocaleString('en-IN')}</p>
                ${travelDate ? `<p><strong>Travel Date:</strong> ${new Date(travelDate).toLocaleDateString('en-IN')}</p>` : ''}
                
                <h3>Items Booked:</h3>
                ${items.map(item => `
                  <div class="item">
                    <strong>${item.title}</strong><br>
                    Type: ${item.type} | Quantity: ${item.quantity} | Price: ₹${item.price.toLocaleString()}
                  </div>
                `).join('')}
                
                <div class="total">
                  Total Amount: ₹${total.toLocaleString()}
                </div>
              </div>
              
              <p>We look forward to serving you on your journey!</p>
              <p>If you have any questions, please contact our support team.</p>
            </div>
            <div class="footer">
              <p>Yaatra Saathi - Your Travel Companion</p>
              <p>This is an automated email. Please do not reply.</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
Booking Confirmation - ${bookingId}

Dear Customer,

Thank you for booking with Yaatra Saathi! Your booking has been confirmed.

Booking Details:
- Booking ID: ${bookingId}
- Booking Date: ${new Date(bookingDate).toLocaleString('en-IN')}
${travelDate ? `- Travel Date: ${new Date(travelDate).toLocaleDateString('en-IN')}` : ''}

Items Booked:
${itemsList}

Total Amount: ₹${total.toLocaleString()}

We look forward to serving you on your journey!

Yaatra Saathi - Your Travel Companion
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Booking confirmation email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error sending booking confirmation email:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Send booking alert email (for admin/notifications)
 */
const sendBookingAlert = async (adminEmail, bookingDetails) => {
  try {
    const { bookingId, userId, items, total } = bookingDetails;
    
    const mailOptions = {
      from: process.env.MAIL_FROM || `"Yaatra Saathi" <${process.env.SMTP_USER || process.env.EMAIL_USER || 'noreply@yaatrasaathi.com'}>`,
      to: adminEmail,
      subject: `New Booking Alert - ${bookingId}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #2196F3; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
            .content { background: #f9f9f9; padding: 20px; border-radius: 0 0 5px 5px; }
            .alert { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 15px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🔔 New Booking Alert</h1>
            </div>
            <div class="content">
              <div class="alert">
                <strong>New booking received!</strong>
              </div>
              <p><strong>Booking ID:</strong> ${bookingId}</p>
              <p><strong>User ID:</strong> ${userId}</p>
              <p><strong>Total Amount:</strong> ₹${total.toLocaleString()}</p>
              <p><strong>Items:</strong> ${items.length} item(s)</p>
              <p>Please check the admin panel for more details.</p>
            </div>
          </div>
        </body>
        </html>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Booking alert email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error sending booking alert email:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Send login alert email to user
 */
const sendLoginAlertEmail = async (user) => {
  try {
    if (!user || !user.email) {
      console.warn('⚠️  Cannot send login alert: user or email missing');
      return { success: false, error: 'User or email missing' };
    }

    const userName = user.name?.first || user.name?.last 
      ? `${user.name.first || ''} ${user.name.last || ''}`.trim() 
      : user.username || 'User';
    
    const loginTime = new Date().toLocaleString('en-IN', { 
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'medium'
    });

    const mailOptions = {
      from: process.env.MAIL_FROM || `"Yaatra Saathi" <${process.env.SMTP_USER || process.env.EMAIL_USER || 'noreply@yaatrasaathi.com'}>`,
      to: user.email,
      subject: 'Login Alert - Yaatra Saathi',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #2196F3; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
            .content { background: #f9f9f9; padding: 20px; border-radius: 0 0 5px 5px; }
            .alert { background: #e3f2fd; border-left: 4px solid #2196F3; padding: 15px; margin: 15px 0; }
            .info { background: white; padding: 15px; margin: 15px 0; border-radius: 5px; }
            .warning { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 15px 0; }
            .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🔐 Login Alert</h1>
            </div>
            <div class="content">
              <p>Hello ${userName},</p>
              <div class="alert">
                <strong>A login was just detected on your Yaatra Saathi account.</strong>
              </div>
              <div class="info">
                <p><strong>Login Time:</strong> ${loginTime}</p>
                <p><strong>Account:</strong> ${user.email}</p>
              </div>
              <div class="warning">
                <p><strong>⚠️ Security Notice:</strong></p>
                <p>If this wasn't you, please reset your password immediately to secure your account.</p>
              </div>
              <p>Thank you for using Yaatra Saathi!</p>
            </div>
            <div class="footer">
              <p>Yaatra Saathi - Your Travel Companion</p>
              <p>This is an automated security alert. Please do not reply.</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
Login Alert - Yaatra Saathi

Hello ${userName},

A login was just detected on your Yaatra Saathi account.

Login Time: ${loginTime}
Account: ${user.email}

⚠️ Security Notice:
If this wasn't you, please reset your password immediately to secure your account.

Thank you for using Yaatra Saathi!

Yaatra Saathi - Your Travel Companion
This is an automated security alert. Please do not reply.
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Login alert email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error sending login alert email:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Send payment confirmation email (enhanced with user name)
 */
const sendPaymentConfirmationEmail = async (user, payment) => {
  try {
    if (!user || !user.email) {
      console.warn('⚠️  Cannot send payment confirmation: user or email missing');
      return { success: false, error: 'User or email missing' };
    }

    const userName = user.name?.first || user.name?.last 
      ? `${user.name.first || ''} ${user.name.last || ''}`.trim() 
      : user.username || 'Customer';
    
    const { paymentId, amount, bookingId, paymentMethod, transactionId, currency = 'INR' } = payment;
    const paymentTime = new Date().toLocaleString('en-IN', { 
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'medium'
    });

    const mailOptions = {
      from: process.env.MAIL_FROM || `"Yaatra Saathi" <${process.env.SMTP_USER || process.env.EMAIL_USER || 'noreply@yaatrasaathi.com'}>`,
      to: user.email,
      subject: `Payment Successful - Yaatra Saathi`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #4CAF50; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
            .content { background: #f9f9f9; padding: 20px; border-radius: 0 0 5px 5px; }
            .success { background: #d4edda; border-left: 4px solid #28a745; padding: 15px; margin: 15px 0; }
            .payment-details { background: white; padding: 15px; margin: 15px 0; border-radius: 5px; }
            .amount { font-size: 24px; font-weight: bold; color: #4CAF50; text-align: center; margin: 20px 0; }
            .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>✅ Payment Successful</h1>
            </div>
            <div class="content">
              <p>Hello ${userName},</p>
              <div class="success">
                <strong>Thank you for your purchase! Your payment has been processed successfully.</strong>
              </div>
              <div class="payment-details">
                <div class="amount">₹${amount.toLocaleString('en-IN')}</div>
                <p><strong>Payment ID:</strong> ${paymentId}</p>
                ${transactionId ? `<p><strong>Transaction ID:</strong> ${transactionId}</p>` : ''}
                ${bookingId ? `<p><strong>Booking ID:</strong> ${bookingId}</p>` : ''}
                <p><strong>Payment Method:</strong> ${paymentMethod || 'N/A'}</p>
                <p><strong>Payment Date:</strong> ${paymentTime}</p>
              </div>
              <p>Your payment has been confirmed and your booking is being processed.</p>
              <p>If you have any questions, please contact our support team.</p>
            </div>
            <div class="footer">
              <p>Yaatra Saathi - Your Travel Companion</p>
              <p>This is an automated email. Please do not reply.</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
Payment Successful - Yaatra Saathi

Hello ${userName},

Thank you for your purchase! Your payment has been processed successfully.

Payment Amount: ₹${amount.toLocaleString('en-IN')}
Payment ID: ${paymentId}
${transactionId ? `Transaction ID: ${transactionId}\n` : ''}${bookingId ? `Booking ID: ${bookingId}\n` : ''}Payment Method: ${paymentMethod || 'N/A'}
Payment Date: ${paymentTime}

Your payment has been confirmed and your booking is being processed.

If you have any questions, please contact our support team.

Yaatra Saathi - Your Travel Companion
This is an automated email. Please do not reply.
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Payment confirmation email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error sending payment confirmation email:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Send payment confirmation email (legacy function for backward compatibility)
 */
const sendPaymentConfirmation = async (userEmail, paymentDetails) => {
  // This is a legacy function that accepts email string instead of user object
  // For backward compatibility, we'll create a minimal user object
  return sendPaymentConfirmationEmail(
    { email: userEmail, username: 'Customer' },
    paymentDetails
  );
};

/**
 * Send wallet top-up confirmation email
 */
const sendWalletTopupEmail = async (user, { addedAmount, newBalance }) => {
  try {
    if (!user || !user.email) {
      console.warn('⚠️  Cannot send wallet top-up email: user or email missing');
      return { success: false, error: 'User or email missing' };
    }

    const userName = user.name?.first || user.name?.last 
      ? `${user.name.first || ''} ${user.name.last || ''}`.trim() 
      : user.username || 'User';
    
    const topupTime = new Date().toLocaleString('en-IN', { 
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'medium'
    });

    const mailOptions = {
      from: process.env.MAIL_FROM || `"Yaatra Saathi" <${process.env.SMTP_USER || process.env.EMAIL_USER || 'noreply@yaatrasaathi.com'}>`,
      to: user.email,
      subject: 'Wallet Top-Up Successful - Yaatra Saathi',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #9C27B0; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
            .content { background: #f9f9f9; padding: 20px; border-radius: 0 0 5px 5px; }
            .success { background: #e1bee7; border-left: 4px solid #9C27B0; padding: 15px; margin: 15px 0; }
            .wallet-details { background: white; padding: 15px; margin: 15px 0; border-radius: 5px; }
            .amount-added { font-size: 20px; font-weight: bold; color: #9C27B0; text-align: center; margin: 15px 0; }
            .balance { font-size: 24px; font-weight: bold; color: #4CAF50; text-align: center; margin: 20px 0; }
            .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>💳 Wallet Top-Up Successful</h1>
            </div>
            <div class="content">
              <p>Hello ${userName},</p>
              <div class="success">
                <strong>You have successfully added money to your Yaatra Wallet!</strong>
              </div>
              <div class="wallet-details">
                <p class="amount-added">Amount Added: ₹${addedAmount.toLocaleString('en-IN')}</p>
                <p class="balance">New Wallet Balance: ₹${newBalance.toLocaleString('en-IN')}</p>
                <p><strong>Transaction Date:</strong> ${topupTime}</p>
              </div>
              <p>You can now use your wallet balance to pay for bookings and services on Yaatra Saathi.</p>
              <p>If you have any questions or notice any issues with this transaction, please contact our support team immediately.</p>
            </div>
            <div class="footer">
              <p>Yaatra Saathi - Your Travel Companion</p>
              <p>This is an automated email. Please do not reply.</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
Wallet Top-Up Successful - Yaatra Saathi

Hello ${userName},

You have successfully added money to your Yaatra Wallet!

Amount Added: ₹${addedAmount.toLocaleString('en-IN')}
New Wallet Balance: ₹${newBalance.toLocaleString('en-IN')}
Transaction Date: ${topupTime}

You can now use your wallet balance to pay for bookings and services on Yaatra Saathi.

If you have any questions or notice any issues with this transaction, please contact our support team immediately.

Yaatra Saathi - Your Travel Companion
This is an automated email. Please do not reply.
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Wallet top-up email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error sending wallet top-up email:', error);
    return { success: false, error: error.message };
  }
};

module.exports = {
  sendBookingConfirmation,
  sendBookingAlert,
  sendPaymentConfirmation, // Legacy function for backward compatibility
  sendPaymentConfirmationEmail, // New enhanced function with user object
  sendLoginAlertEmail,
  sendWalletTopupEmail,
  transporter
};

