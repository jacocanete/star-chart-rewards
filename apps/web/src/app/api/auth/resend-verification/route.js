import sql from "@/app/api/utils/sql";
import { sendVerificationEmail, generateSecureToken } from "@/app/api/utils/email";

export async function POST(request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return new Response(
        JSON.stringify({ error: "Email is required" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    // Find unverified user
    const user = await sql`
      SELECT id, name, email, email_verified 
      FROM auth_users 
      WHERE email = ${email}
    `;

    if (user.length === 0) {
      return new Response(
        JSON.stringify({ error: "No account found with this email address" }),
        {
          status: 404,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    if (user[0].email_verified) {
      return new Response(
        JSON.stringify({ error: "Email is already verified" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    // Generate new verification token
    const verificationToken = generateSecureToken();
    const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Update user with new verification token
    await sql`
      UPDATE auth_users 
      SET verification_token = ${verificationToken}, 
          verification_token_expires = ${verificationExpires}
      WHERE id = ${user[0].id}
    `;

    // Send verification email
    try {
      await sendVerificationEmail(email, verificationToken, user[0].name);
    } catch (emailError) {
      console.error("Failed to send verification email:", emailError);
      return new Response(
        JSON.stringify({ error: "Failed to send verification email. Please try again later." }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    return new Response(
      JSON.stringify({
        message: "Verification email sent successfully. Please check your email.",
        email: email,
      }),
      {
        headers: { "Content-Type": "application/json" },
      },
    );
  } catch (error) {
    console.error("Resend verification error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error: " + error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      },
    );
  }
}