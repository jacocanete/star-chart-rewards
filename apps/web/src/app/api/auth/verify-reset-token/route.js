import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const body = await request.json();
    const { token, email } = body;

    if (!token || !email) {
      return Response.json({ error: "Token and email are required" }, { status: 400 });
    }

    // Check if token exists and is valid
    const tokenData = await sql`
      SELECT identifier, token, expires FROM auth_verification_token
      WHERE token = ${token} AND identifier = ${email}
    `;

    if (tokenData.length === 0) {
      return Response.json({ error: "Invalid token" }, { status: 400 });
    }

    // Check if token has expired
    const tokenExpiry = new Date(tokenData[0].expires);
    const now = new Date();

    if (now > tokenExpiry) {
      // Clean up expired token
      await sql`
        DELETE FROM auth_verification_token
        WHERE token = ${token} AND identifier = ${email}
      `;
      
      return Response.json({ error: "Token has expired" }, { status: 400 });
    }

    return Response.json({ valid: true });

  } catch (error) {
    console.error("Token verification error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}