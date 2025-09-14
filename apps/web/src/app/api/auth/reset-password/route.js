import sql from "@/app/api/utils/sql";
import {
  sendPasswordResetEmail,
  generateSecureToken,
} from "@/app/api/utils/email";

export async function POST(request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return new Response(JSON.stringify({ error: "Email is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Find user
    const user = await sql`
      SELECT id, name, email, email_verified 
      FROM auth_users 
      WHERE email = ${email}
    `;

    if (user.length === 0) {
      // Don't reveal if email exists or not for security
      return new Response(
        JSON.stringify({
          message:
            "If an account with this email exists, a password reset link has been sent.",
        }),
        {
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    // Only allow password reset for verified accounts
    if (!user[0].email_verified) {
      return new Response(
        JSON.stringify({
          error:
            "Account email is not verified. Please verify your email first before resetting your password.",
          requiresVerification: true,
          email: email,
        }),
        {
          status: 403,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    // Generate reset token
    const resetToken = generateSecureToken();
    const resetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    // Update user with reset token
    await sql`
      UPDATE auth_users 
      SET reset_token = ${resetToken}, 
          reset_token_expires = ${resetExpires}
      WHERE id = ${user[0].id}
    `;

    // Send password reset email
    try {
      await sendPasswordResetEmail(email, resetToken, user[0].name);
    } catch (emailError) {
      console.error("Failed to send password reset email:", emailError);
      return new Response(
        JSON.stringify({
          error: "Failed to send password reset email. Please try again later.",
        }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    return new Response(
      JSON.stringify({
        message:
          "Password reset email sent successfully. Please check your email.",
      }),
      {
        headers: { "Content-Type": "application/json" },
      },
    );
  } catch (error) {
    console.error("Password reset request error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error: " + error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      },
    );
  }
}
