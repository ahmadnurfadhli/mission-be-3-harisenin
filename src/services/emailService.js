const nodemailer = require('nodemailer');

// Configure nodemailer transporter
const createTransporter = () => {
  // If SMTP environment variables are provided, use them
  if (process.env.SMTP_HOST && process.env.SMTP_USER) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT, 10) || 587,
      secure: process.env.SMTP_SECURE === 'true' || process.env.SMTP_PORT === '465',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  }

  // Fallback test/development transporter (e.g. JSON/stream or default test credentials)
  return nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    auth: {
      user: process.env.ETHEREAL_USER || 'ethereal.user@ethereal.email',
      pass: process.env.ETHEREAL_PASS || 'etherealpassword'
    }
  });
};

const transporter = createTransporter();

/**
 * Send email verification link to newly registered user
 * @param {string} toEmail - Recipient email
 * @param {string} token - UUID verification token
 * @param {string} fullname - Recipient name
 */
const sendVerificationEmail = async (toEmail, token, fullname = 'User') => {
  const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
  const verificationUrl = `${baseUrl}/api/verify-email?token=${token}`;

  const mailOptions = {
    from: process.env.EMAIL_FROM || '"EduCourse Platform" <no-reply@educourse.com>',
    to: toEmail,
    subject: 'Verify Your EduCourse Account',
    text: `Hello ${fullname},\n\nPlease verify your email address by visiting this link:\n${verificationUrl}\n\nVerification Token: ${token}\n\nThank you!`,
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #4f46e5; margin-bottom: 20px;">Welcome to EduCourse!</h2>
        <p>Hello <strong>${fullname}</strong>,</p>
        <p>Thank you for registering. Please click the button below to verify your email address and activate your account:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${verificationUrl}" style="background-color: #4f46e5; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">Verify Email Address</a>
        </div>
        <p style="font-size: 14px; color: #64748b;">Or copy and paste this link into your browser:</p>
        <p style="font-size: 14px; word-break: break-all; color: #4f46e5;">
          <a href="${verificationUrl}">${verificationUrl}</a>
        </p>
        <p style="font-size: 14px; color: #64748b;">Your verification token: <code>${token}</code></p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 25px 0;" />
        <p style="font-size: 12px; color: #94a3b8;">If you did not register for this account, you can safely ignore this email.</p>
      </div>
    `
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`[EmailService] Verification email sent to ${toEmail}. Message ID: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    // Log error gracefully and avoid breaking registration process
    console.warn(`[EmailService] Notice: Could not send email via SMTP (${error.message}). In development mode, verification token is: ${token}`);
    return { success: false, error: error.message, token };
  }
};

module.exports = {
  transporter,
  sendVerificationEmail
};
