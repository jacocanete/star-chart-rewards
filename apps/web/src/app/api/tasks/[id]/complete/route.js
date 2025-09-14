import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// POST /api/tasks/[id]/complete - Complete a task and award stars
export async function POST(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;

    // Get the task details
    const [task] = await sql`
      SELECT id, title, stars, child_id, linked_reward_id
      FROM tasks 
      WHERE id = ${id} AND user_id = ${session.user.id}
    `;

    if (!task) {
      return Response.json({ error: "Task not found" }, { status: 404 });
    }

    if (!task.child_id) {
      return Response.json({ error: "Task must be assigned to a child to complete" }, { status: 400 });
    }

    const currentDate = new Date();
    const monthYear = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;

    // Use transaction to ensure data consistency
    const [completedTask, updatedChild, rewardProgress, prizeEntry] = await sql.transaction([
      // 1. Record the completed task
      sql`
        INSERT INTO completed_tasks (user_id, child_id, task_title, stars_earned, linked_reward_id)
        VALUES (${session.user.id}, ${task.child_id}, ${task.title}, ${task.stars}, ${task.linked_reward_id || null})
        RETURNING id, task_title, stars_earned, completed_at
      `,
      
      // 2. Update child's total stars
      sql`
        UPDATE children 
        SET total_stars = total_stars + ${task.stars}, updated_at = NOW()
        WHERE id = ${task.child_id} AND user_id = ${session.user.id}
        RETURNING id, name, total_stars
      `,
      
      // 3. If task is linked to a reward, allocate stars automatically
      task.linked_reward_id ? sql`
        INSERT INTO reward_progress (user_id, child_id, reward_id, allocated_stars)
        VALUES (${session.user.id}, ${task.child_id}, ${task.linked_reward_id}, ${task.stars})
        ON CONFLICT (user_id, child_id, reward_id)
        DO UPDATE SET 
          allocated_stars = reward_progress.allocated_stars + ${task.stars},
          updated_at = NOW()
        RETURNING id, allocated_stars
      ` : sql`SELECT NULL as id, NULL as allocated_stars`,
      
      // 4. Create or update prize draw entry for this month
      sql`
        INSERT INTO prize_draw_entries (user_id, child_id, month_year, entries_count)
        VALUES (${session.user.id}, ${task.child_id}, ${monthYear}, 1)
        ON CONFLICT (user_id, child_id, month_year)
        DO UPDATE SET entries_count = prize_draw_entries.entries_count + 1
        RETURNING id, entries_count
      `
    ]);

    // 5. Delete the task from active tasks
    await sql`
      DELETE FROM tasks 
      WHERE id = ${id} AND user_id = ${session.user.id}
    `;

    return Response.json({ 
      message: "Task completed successfully",
      completedTask: completedTask[0],
      updatedChild: updatedChild[0],
      rewardProgress: rewardProgress[0],
      prizeEntry: prizeEntry[0]
    });
  } catch (error) {
    console.error("Error completing task:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}