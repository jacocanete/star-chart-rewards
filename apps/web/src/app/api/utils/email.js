import { randomBytes } from "crypto";

// Simple email utility for verification and password reset
// This would normally use a service like SendGrid, Mailgun, or AWS SES
// For now, we'll simulate email sending and log to console

export async function sendVerificationEmail(email, verificationToken, name) {
  const verificationUrl = `${process.env.APP_URL || "http://localhost:3000"}/api/auth/verify-email?token=${verificationToken}`;

  const emailContent = `
    Hi ${name || "there"},
    
    Welcome to Star Chart Rewards! Please verify your email address by clicking the link below:
    
    ${verificationUrl}
    
    This link will expire in 24 hours.
    
    If you didn't create an account with us, please ignore this email.
    
    Best regards,
    The Star Chart Rewards Team
  `;

  // In a real application, you would use an email service here
  // For demonstration, we'll log the email content
  console.log("=== VERIFICATION EMAIL ===");
  console.log(`To: ${email}`);
  console.log(`Subject: Verify your Star Chart Rewards account`);
  console.log(`Content:\n${emailContent}`);
  console.log("========================");

  // Simulate successful email sending
  return { success: true, message: "Verification email sent successfully" };
}

export async function sendPasswordResetEmail(email, resetToken, name) {
  const resetUrl = `${process.env.APP_URL || "http://localhost:3000"}/reset-password?token=${resetToken}`;

  const emailContent = `
    Hi ${name || "there"},
    
    You requested a password reset for your Star Chart Rewards account. Click the link below to reset your password:
    
    ${resetUrl}
    
    This link will expire in 1 hour.
    
    If you didn't request a password reset, please ignore this email.
    
    Best regards,
    The Star Chart Rewards Team
  `;

  // In a real application, you would use an email service here
  console.log("=== PASSWORD RESET EMAIL ===");
  console.log(`To: ${email}`);
  console.log(`Subject: Reset your Star Chart Rewards password`);
  console.log(`Content:\n${emailContent}`);
  console.log("===========================");

  return { success: true, message: "Password reset email sent successfully" };
}

// Generate a secure random token
export function generateSecureToken() {
  return randomBytes(32).toString("hex");
}
