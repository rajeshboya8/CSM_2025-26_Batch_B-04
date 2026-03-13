# Email Configuration Guide

## Problem
Emails are not being sent because SMTP credentials are not configured.

## Solution Options

### Option 1: Configure Gmail SMTP (Recommended for Production)

1. **Get Gmail App Password:**
   - Go to your Google Account: https://myaccount.google.com/
   - Security → 2-Step Verification (enable if not enabled)
   - App passwords → Generate app password
   - Select "Mail" and "Other (Custom name)" → Enter "SRIT System"
   - Copy the 16-character password

2. **Update `backend/.env` file:**
   ```env
   EMAIL_SERVICE=gmail
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASSWORD=your-16-char-app-password
   EMAIL_FROM=noreply@srit.edu
   APP_URL=http://localhost:5173
   ```

3. **Restart Backend:**
   ```bash
   cd backend
   npm run dev
   ```

### Option 2: Use Development Mode (Current Setup)

The system now returns the verification link in the registration response, so you can:
1. Register an employee
2. Copy the `verificationLink` from the response
3. Open it in your browser to verify the email

**Example Response:**
```json
{
  "message": "Registration successful. Email service not configured. Use the verification link below.",
  "id": "...",
  "verificationLink": "http://localhost:5173/employee/verify-email?token=...",
  "verificationToken": "..."
}
```

### Option 3: Use Other Email Services

**For Outlook/Hotmail:**
```env
EMAIL_SERVICE=hotmail
EMAIL_USER=your-email@outlook.com
EMAIL_PASSWORD=your-password
```

**For Custom SMTP:**
Update `backend/src/services/emailService.js` to use:
```javascript
transporter = nodemailer.createTransport({
  host: "smtp.yourdomain.com",
  port: 587,
  secure: false,
  auth: {
    user: "your-email@yourdomain.com",
    pass: "your-password"
  }
});
```

## Testing Email

After configuring, test by registering a new employee. Check:
1. Backend console for "Verification email sent to..." message
2. Your email inbox (check spam folder)
3. The verification link should work

## Troubleshooting

- **"Email service not configured"**: Add EMAIL_USER and EMAIL_PASSWORD to .env
- **"Invalid login"**: Use App Password, not regular Gmail password
- **"Connection timeout"**: Check firewall/network settings
- **Emails in spam**: Check spam folder, verify sender email

## Current Status

✅ **Development Mode Active**: Verification links are returned in API response
⚠️ **Email Service**: Not configured (emails won't be sent automatically)
