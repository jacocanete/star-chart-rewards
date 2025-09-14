import sql from "@/app/api/utils/sql";
import { randomBytes, scrypt } from "crypto";
import { promisify } from "util";

const scryptAsync = promisify(scrypt);

async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = await scryptAsync(password, salt, 64);
  return salt + ":" + hash.toString("hex");
}

export async function POST(request) {
  try {
    const { token, newPassword, email } = await request.json();

    if (!token || !newPassword) {
      return new Response(
        JSON.stringify({ error: "Reset token and new password are required" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    // Validate password length
    if (newPassword.length < 6) {
      return new Response(
        JSON.stringify({
          error: "Password must be at least 6 characters long",
        }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    // Find user with matching reset token
    const user = await sql`
      SELECT id, email, name, reset_token_expires 
      FROM auth_users 
      WHERE reset_token = ${token} AND email_verified = TRUE
    `;

    if (user.length === 0) {
      return new Response(
        JSON.stringify({ error: "Invalid or expired reset token" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    // Check if email matches (if provided)
    if (email && user[0].email !== email) {
      return new Response(JSON.stringify({ error: "Invalid reset token" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Check if token has expired
    const now = new Date();
    const tokenExpires = new Date(user[0].reset_token_expires);

    if (now > tokenExpires) {
      return new Response(
        JSON.stringify({
          error:
            "Reset token has expired. Please request a new password reset.",
        }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    // Hash new password
    const hashedPassword = await hashPassword(newPassword);

    // Update password and clear reset token
    await sql`
      UPDATE auth_users 
      SET reset_token = NULL, 
          reset_token_expires = NULL 
      WHERE id = ${user[0].id}
    `;

    // Update password in accounts table
    await sql`
      UPDATE auth_accounts 
      SET password = ${hashedPassword}
      WHERE "userId" = ${user[0].id} AND provider = 'credentials'
    `;

    // Delete all sessions for this user (force logout for security)
    await sql`
      DELETE FROM auth_sessions
      WHERE "userId" = ${user[0].id}
    `;

    return new Response(
      JSON.stringify({
        message:
          "Password updated successfully. You can now sign in with your new password.",
        passwordUpdated: true,
        user: {
          id: user[0].id,
          email: user[0].email,
          name: user[0].name,
        },
      }),
      {
        headers: { "Content-Type": "application/json" },
      },
    );
  } catch (error) {
    console.error("Password update error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error: " + error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      },
    );
  }
}
