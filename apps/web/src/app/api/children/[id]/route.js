import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// PUT /api/children/[id] - Update a child
export async function PUT(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;
    const body = await request.json();
    const { name, imageUrl } = body;

    if (!name || name.trim().length === 0) {
      return Response.json({ error: "Name is required" }, { status: 400 });
    }

    if (name.length > 255) {
      return Response.json({ error: "Name is too long" }, { status: 400 });
    }

    const [child] = await sql`
      UPDATE children 
      SET name = ${name.trim()}, image_url = ${imageUrl || null}, updated_at = NOW()
      WHERE id = ${id} AND user_id = ${session.user.id}
      RETURNING id, name, image_url, total_stars, created_at, updated_at
    `;

    if (!child) {
      return Response.json({ error: "Child not found" }, { status: 404 });
    }

    return Response.json({ child });
  } catch (error) {
    console.error("Error updating child:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

// DELETE /api/children/[id] - Delete a child
export async function DELETE(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;

    // Check if child exists and belongs to user
    const [child] = await sql`
      SELECT id FROM children 
      WHERE id = ${id} AND user_id = ${session.user.id}
    `;

    if (!child) {
      return Response.json({ error: "Child not found" }, { status: 404 });
    }

    // Delete the child (cascading will handle related records)
    await sql`
      DELETE FROM children 
      WHERE id = ${id} AND user_id = ${session.user.id}
    `;

    return Response.json({ message: "Child deleted successfully" });
  } catch (error) {
    console.error("Error deleting child:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}