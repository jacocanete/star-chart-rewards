import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// GET /api/children - Get all children for the authenticated user
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const children = await sql`
      SELECT id, name, image_url, total_stars, created_at, updated_at 
      FROM children 
      WHERE user_id = ${session.user.id} 
      ORDER BY created_at ASC
    `;

    return Response.json({ children });
  } catch (error) {
    console.error("Error fetching children:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

// POST /api/children - Create a new child
export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { name, imageUrl } = body;

    if (!name || name.trim().length === 0) {
      return Response.json({ error: "Name is required" }, { status: 400 });
    }

    if (name.length > 255) {
      return Response.json({ error: "Name is too long" }, { status: 400 });
    }

    const [child] = await sql`
      INSERT INTO children (user_id, name, image_url)
      VALUES (${session.user.id}, ${name.trim()}, ${imageUrl || null})
      RETURNING id, name, image_url, total_stars, created_at, updated_at
    `;

    return Response.json({ child });
  } catch (error) {
    console.error("Error creating child:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}