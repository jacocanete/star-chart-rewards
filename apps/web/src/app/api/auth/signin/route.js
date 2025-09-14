import sql from "@/app/api/utils/sql";
import { createHmac, createHash } from "crypto";

async function verifyPassword(password, hashedPassword) {
  const [salt, hash] = hashedPassword.split(":");
  // Use SHA-256 instead of scrypt to match signup
  const computedHash = createHash("sha256")
    .update(password + salt)
    .digest("hex");
  return hash === computedHash;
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
    const { email, password } = await request.json();

    if (!email || !password) {
      return new Response(
        JSON.stringify({ error: "Email and password are required" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    // Find user
    const user = await sql`
      SELECT u.id, u.name, u.email, u.email_verified, a.password
      FROM auth_users u
      JOIN auth_accounts a ON u.id = a."userId"
      WHERE u.email = ${email} AND a.provider = 'credentials'
    `;

    if (user.length === 0) {
      return new Response(
        JSON.stringify({ error: "Invalid email or password" }),
        {
          status: 401,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    // Check if email is verified
    if (!user[0].email_verified) {
      return new Response(
        JSON.stringify({
          error:
            "Email not verified. Please check your email and click the verification link before signing in.",
          requiresVerification: true,
          email: user[0].email,
        }),
        {
          status: 403,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    // Check password
    const isValid = await verifyPassword(password, user[0].password);
    if (!isValid) {
      return new Response(
        JSON.stringify({ error: "Invalid email or password" }),
        {
          status: 401,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    // Create JWT token manually
    const tokenPayload = {
      sub: user[0].id.toString(),
      email: user[0].email,
      name: user[0].name,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 30 * 24 * 60 * 60, // 30 days
    };

    const token = createJWT(
      tokenPayload,
      process.env.AUTH_SECRET || "fallback-secret",
    );

    return new Response(
      JSON.stringify({
        jwt: token,
        user: {
          id: user[0].id,
          email: user[0].email,
          name: user[0].name,
          verified: true,
        },
      }),
      {
        headers: { "Content-Type": "application/json" },
      },
    );
  } catch (error) {
    console.error("Signin error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error: " + error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      },
    );
  }
}
