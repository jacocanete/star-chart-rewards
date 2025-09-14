import sql from "@/app/api/utils/sql";
import { randomBytes, createHash, createHmac } from "crypto";
import {
  sendVerificationEmail,
  generateSecureToken,
} from "@/app/api/utils/email";

async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  // Use SHA-256 instead of scrypt to avoid WASM issues
  const hash = createHash("sha256")
    .update(password + salt)
    .digest("hex");
  return salt + ":" + hash;
}

// Proper HS256 JWT creation without external library
function base64UrlEncode(objOrBuffer) {
  const buf = Buffer.isBuffer(objOrBuffer)
    ? objOrBuffer
    : Buffer.from(JSON.stringify(objOrBuffer));
  return buf
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function createJWT(payload, secret) {
  const header = { alg: "HS256", typ: "JWT" };
  const encodedHeader = base64UrlEncode(header);
  const encodedPayload = base64UrlEncode(payload);
  const data = `${encodedHeader}.${encodedPayload}`;
  const signature = createHmac("sha256", secret).update(data).digest();
  const encodedSignature = base64UrlEncode(signature);
  return `${encodedHeader}.${encodedPayload}.${encodedSignature}`;
}

export async function POST(request) {
  try {
    const { email, password, name } = await request.json();

    if (!email || !password || !name) {
      return new Response(
        JSON.stringify({ error: "Missing required fields" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return new Response(JSON.stringify({ error: "Invalid email format" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Validate password length
    if (password.length < 6) {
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

    // Check if user already exists
    const existingUser = await sql`
      SELECT id FROM auth_users WHERE email = ${email}
    `;

    if (existingUser.length > 0) {
      return new Response(JSON.stringify({ error: "User already exists" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Generate verification token
    const verificationToken = generateSecureToken();
    const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Create user (unverified)
    const newUser = await sql`
      INSERT INTO auth_users (name, email, email_verified, verification_token, verification_token_expires) 
      VALUES (${name}, ${email}, FALSE, ${verificationToken}, ${verificationExpires})
      RETURNING id, name, email
    `;

    // Create account record
    await sql`
      INSERT INTO auth_accounts ("userId", type, provider, "providerAccountId", password)
      VALUES (${newUser[0].id}, 'credentials', 'credentials', ${email}, ${hashedPassword})
    `;

    // Send verification email
    try {
      await sendVerificationEmail(email, verificationToken, name);
    } catch (emailError) {
      console.error("Failed to send verification email:", emailError);
      // Don't fail registration if email fails, but log the error
    }

    // Return success message (no JWT token until verified)
    return new Response(
      JSON.stringify({
        message:
          "Account created successfully. Please check your email to verify your account before signing in.",
        requiresVerification: true,
        user: {
          id: newUser[0].id,
          email: newUser[0].email,
          name: newUser[0].name,
          verified: false,
        },
      }),
      {
        headers: { "Content-Type": "application/json" },
      },
    );
  } catch (error) {
    console.error("Signup error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error: " + error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      },
    );
  }
}
