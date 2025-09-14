import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// DELETE /api/rewards/[id] - Delete a reward
export async function DELETE(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;

    // Check if reward exists and belongs to user
    const [reward] = await sql`
      SELECT id FROM rewards 
      WHERE id = ${id} AND user_id = ${session.user.id}
    `;

    if (!reward) {
      return Response.json({ error: "Reward not found" }, { status: 404 });
    }

    // Delete the reward (cascading will handle related records)
    await sql`
      DELETE FROM rewards 
      WHERE id = ${id} AND user_id = ${session.user.id}
    `;

    return Response.json({ message: "Reward deleted successfully" });
  } catch (error) {
    console.error("Error deleting reward:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}