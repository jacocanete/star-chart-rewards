import sql from "@/app/api/utils/sql";

export async function GET(request) {
  try {
    const url = new URL(request.url);
    const token = url.searchParams.get('token');

    if (!token) {
      return new Response(
        JSON.stringify({ error: "Verification token is required" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    // Find user with matching verification token
    const user = await sql`
      SELECT id, email, name, verification_token_expires 
      FROM auth_users 
      WHERE verification_token = ${token} AND email_verified = FALSE
    `;

    if (user.length === 0) {
      return new Response(
        JSON.stringify({ error: "Invalid or expired verification token" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    // Check if token has expired
    const now = new Date();
    const tokenExpires = new Date(user[0].verification_token_expires);
    
    if (now > tokenExpires) {
      return new Response(
        JSON.stringify({ error: "Verification token has expired. Please request a new verification email." }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    // Verify the user's email
    await sql`
      UPDATE auth_users 
      SET email_verified = TRUE, 
          verification_token = NULL, 
          verification_token_expires = NULL 
      WHERE id = ${user[0].id}
    `;

    // Return HTML response for web browsers
    const successHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Email Verified - Star Jar Rewards</title>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <style>
            body { 
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              max-width: 500px;
              margin: 50px auto;
              padding: 20px;
              text-align: center;
              background: linear-gradient(135deg, #8B5CF6, #7C3AED);
              min-height: 100vh;
              display: flex;
              align-items: center;
              justify-content: center;
            }
            .card {
              background: white;
              border-radius: 16px;
              padding: 40px;
              box-shadow: 0 10px 30px rgba(0,0,0,0.2);
            }
            .success-icon {
              font-size: 48px;
              margin-bottom: 20px;
            }
            h1 { 
              color: #059669;
              margin-bottom: 16px;
            }
            p { 
              color: #374151;
              line-height: 1.6;
              margin-bottom: 24px;
            }
            .button {
              display: inline-block;
              background: #7C3AED;
              color: white;
              padding: 12px 24px;
              border-radius: 8px;
              text-decoration: none;
              font-weight: 600;
            }
            .button:hover {
              background: #6D28D9;
            }
          </style>
        </head>
        <body>
          <div class="card">
            <div class="success-icon">✅</div>
            <h1>Email Verified Successfully!</h1>
            <p>
              Welcome to Star Jar Rewards, <strong>${user[0].name}</strong>!<br>
              Your email has been verified and your account is now active.
            </p>
            <p>You can now sign in to your account and start using the app.</p>
            <a href="/account/signin" class="button">Sign In Now</a>
          </div>
        </body>
      </html>
    `;

    return new Response(successHtml, {
      headers: { "Content-Type": "text/html" },
    });
  } catch (error) {
    console.error("Email verification error:", error);
    
    const errorHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Verification Error - Star Jar Rewards</title>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <style>
            body { 
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              max-width: 500px;
              margin: 50px auto;
              padding: 20px;
              text-align: center;
              background: linear-gradient(135deg, #8B5CF6, #7C3AED);
              min-height: 100vh;
              display: flex;
              align-items: center;
              justify-content: center;
            }
            .card {
              background: white;
              border-radius: 16px;
              padding: 40px;
              box-shadow: 0 10px 30px rgba(0,0,0,0.2);
            }
            .error-icon {
              font-size: 48px;
              margin-bottom: 20px;
            }
            h1 { 
              color: #DC2626;
              margin-bottom: 16px;
            }
            p { 
              color: #374151;
              line-height: 1.6;
              margin-bottom: 24px;
            }
            .button {
              display: inline-block;
              background: #7C3AED;
              color: white;
              padding: 12px 24px;
              border-radius: 8px;
              text-decoration: none;
              font-weight: 600;
            }
          </style>
        </head>
        <body>
          <div class="card">
            <div class="error-icon">❌</div>
            <h1>Verification Failed</h1>
            <p>Sorry, we couldn't verify your email. The verification link may have expired or is invalid.</p>
            <p>Please try creating a new account or contact support if you continue to have issues.</p>
            <a href="/account/signup" class="button">Try Again</a>
          </div>
        </body>
      </html>
    `;

    return new Response(errorHtml, {
      status: 500,
      headers: { "Content-Type": "text/html" },
    });
  }
}

// Allow POST for mobile app verification
export async function POST(request) {
  try {
    const { token } = await request.json();

    if (!token) {
      return new Response(
        JSON.stringify({ error: "Verification token is required" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    // Find user with matching verification token
    const user = await sql`
      SELECT id, email, name, verification_token_expires 
      FROM auth_users 
      WHERE verification_token = ${token} AND email_verified = FALSE
    `;

    if (user.length === 0) {
      return new Response(
        JSON.stringify({ error: "Invalid or expired verification token" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    // Check if token has expired
    const now = new Date();
    const tokenExpires = new Date(user[0].verification_token_expires);
    
    if (now > tokenExpires) {
      return new Response(
        JSON.stringify({ error: "Verification token has expired. Please request a new verification email." }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    // Verify the user's email
    await sql`
      UPDATE auth_users 
      SET email_verified = TRUE, 
          verification_token = NULL, 
          verification_token_expires = NULL 
      WHERE id = ${user[0].id}
    `;

    return new Response(
      JSON.stringify({
        message: "Email verified successfully. You can now sign in.",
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
    console.error("Email verification error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error: " + error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      },
    );
  }
}