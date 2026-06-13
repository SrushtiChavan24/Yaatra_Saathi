# Email Alert System Setup Guide

This guide explains how to configure the email alert system for Yaatra Saathi.

## 📧 Email Alerts

The system sends three types of email alerts:

1. **Login Alert** - Sent every time a user successfully logs in
2. **Payment Confirmation** - Sent when a user completes a payment/purchase
3. **Wallet Top-Up Confirmation** - Sent when a user adds money to their wallet

## 🔧 Configuration

### Environment Variables

Add the following variables to your `.env` file in the `backend` directory:

```env
# SMTP Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
MAIL_FROM="Yaatra Saathi <noreply@yaatrasaathi.com>"
```

### Gmail Setup (Recommended)

1. **Enable 2-Factor Authentication** on your Gmail account
2. **Generate an App Password**:
   - Go to [Google Account Settings](https://myaccount.google.com/)
   - Navigate to Security → 2-Step Verification → App passwords
   - Generate a new app password for "Mail"
   - Copy the 16-character password

3. **Update `.env` file**:
   ```env
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_SECURE=false
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-16-character-app-password
   ```

### Other Email Providers

#### Outlook/Hotmail
```env
EMAIL_HOST=smtp-mail.outlook.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@outlook.com
EMAIL_PASS=your-password
```

#### Yahoo Mail
```env
EMAIL_HOST=smtp.mail.yahoo.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@yahoo.com
EMAIL_PASS=your-app-password
```

#### Custom SMTP Server
```env
EMAIL_HOST=your-smtp-server.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-username
EMAIL_PASS=your-password
MAIL_FROM="Yaatra Saathi <noreply@yourdomain.com>"
```

## 🧪 Testing

### Test Login Alert
1. Log in to your account through the website
2. Check your email inbox for a login alert email

### Test Payment Confirmation
1. Add items to cart
2. Complete a payment (demo mode is fine)
3. Check your email for payment confirmation

### Test Wallet Top-Up
1. Navigate to Wallet page
2. Add money to wallet (e.g., ₹500)
3. Complete the payment
4. Check your email for wallet top-up confirmation

## ⚠️ Troubleshooting

### Emails Not Sending

1. **Check Environment Variables**:
   - Ensure all required variables are set in `.env`
   - Restart the backend server after updating `.env`

2. **Check Console Logs**:
   - Look for email-related errors in the backend console
   - Check for "Email credentials not configured" warnings

3. **Gmail Issues**:
   - Make sure you're using an App Password, not your regular password
   - Verify 2-Factor Authentication is enabled
   - Check that "Less secure app access" is not required (use App Passwords instead)

4. **Firewall/Network**:
   - Ensure port 587 (or 465 for SSL) is not blocked
   - Check if your network allows SMTP connections

### Test Mode

If email credentials are not configured, the system will use a test account (Ethereal Email) that won't send real emails. You'll see a warning in the console:

```
⚠️  Email credentials not configured. Using test account (emails won't be sent).
```

## 📝 Email Templates

All emails are sent with:
- **HTML formatting** for better readability
- **Plain text fallback** for email clients that don't support HTML
- **Consistent branding** with Yaatra Saathi styling
- **Security notices** where appropriate (login alerts)

## 🔒 Security Notes

- Never commit `.env` file to version control
- Use App Passwords instead of regular passwords for Gmail
- Keep email credentials secure and rotate them periodically
- Email sending errors are logged but don't block the main application flow

## 📞 Support

If you encounter issues:
1. Check the backend console logs for detailed error messages
2. Verify your SMTP credentials are correct
3. Test with a different email provider if issues persist

