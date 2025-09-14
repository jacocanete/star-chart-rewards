import { getToken } from "@auth/core/jwt";

export async function GET(request) {
  const [token, jwtPayload] = await Promise.all([
    getToken({
      req: request,
      secret: process.env.AUTH_SECRET,
      secureCookie: process.env.AUTH_URL?.startsWith("https"),
      raw: true,
    }),
    getToken({
      req: request,
      secret: process.env.AUTH_SECRET,
      secureCookie: process.env.AUTH_URL?.startsWith("https"),
    }),
  ]);

  if (!jwtPayload) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: {
        "Content-Type": "application/json",
      },
    });
  }

  return new Response(
    JSON.stringify({
      jwt: token,
      user: {
        id: jwtPayload.sub,
        email: jwtPayload.email,
        name: jwtPayload.name,
      },
    }),
    {
      headers: {
        "Content-Type": "application/json",
      },
    },
  );
}
