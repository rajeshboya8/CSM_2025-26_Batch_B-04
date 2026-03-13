const nodemailer = require("nodemailer");
const config = require("../config");

let transporter = null;

if (config.email.user && config.email.password) {
  transporter = nodemailer.createTransport({
    service: config.email.service,
    auth: {
      user: config.email.user,
      pass: config.email.password
    }
  });
}

async function sendVerificationEmail(email, token, name) {
  if (!transporter) {
    console.warn("Email service not configured. Skipping email send.");
    return;
  }

  const verificationUrl = `${config.appUrl}/employee/verify-email?token=${token}`;

  const mailOptions = {
    from: config.email.from,
    to: email,
    subject: "SRIT Certificate Verification - Email Verification",
    html: `
      <h2>Welcome to SRIT Certificate Verification System</h2>
      <p>Hello ${name},</p>
      <p>Thank you for registering. Please verify your email address by clicking the link below:</p>
      <p><a href="${verificationUrl}" style="background-color: #4CAF50; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Verify Email</a></p>
      <p>Or copy and paste this link into your browser:</p>
      <p>${verificationUrl}</p>
      <p>This link will expire in 24 hours.</p>
      <p>If you did not register, please ignore this email.</p>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Verification email sent to ${email}`);
  } catch (error) {
    console.error("Error sending verification email:", error);
    throw error;
  }
}

module.exports = {
  sendVerificationEmail
};
