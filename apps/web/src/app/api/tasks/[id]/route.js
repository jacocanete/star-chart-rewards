import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// DELETE /api/tasks/[id] - Delete a task
export async function DELETE(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;

    // Check if task exists and belongs to user
    const [task] = await sql`
      SELECT id FROM tasks 
      WHERE id = ${id} AND user_id = ${session.user.id}
    `;

    if (!task) {
      return Response.json({ error: "Task not found" }, { status: 404 });
    }

    // Delete the task
    await sql`
      DELETE FROM tasks 
      WHERE id = ${id} AND user_id = ${session.user.id}
    `;

    return Response.json({ message: "Task deleted successfully" });
  } catch (error) {
    console.error("Error deleting task:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}