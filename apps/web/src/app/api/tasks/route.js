import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// GET /api/tasks - Get all tasks for the authenticated user
export async function GET(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const url = new URL(request.url);
    const childId = url.searchParams.get('childId');

    let tasks;
    if (childId) {
      tasks = await sql`
        SELECT t.id, t.title, t.stars, t.linked_reward_id, t.child_id, t.created_at,
               c.name as child_name,
               r.title as linked_reward_title
        FROM tasks t
        LEFT JOIN children c ON t.child_id = c.id
        LEFT JOIN rewards r ON t.linked_reward_id = r.id
        WHERE t.user_id = ${session.user.id} AND t.child_id = ${childId}
        ORDER BY t.created_at DESC
      `;
    } else {
      tasks = await sql`
        SELECT t.id, t.title, t.stars, t.linked_reward_id, t.child_id, t.created_at,
               c.name as child_name,
               r.title as linked_reward_title
        FROM tasks t
        LEFT JOIN children c ON t.child_id = c.id
        LEFT JOIN rewards r ON t.linked_reward_id = r.id
        WHERE t.user_id = ${session.user.id}
        ORDER BY t.created_at DESC
      `;
    }

    return Response.json({ tasks });
  } catch (error) {
    console.error("Error fetching tasks:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

// POST /api/tasks - Create a new task
export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { title, stars, childId, linkedRewardId } = body;

    if (!title || title.trim().length === 0) {
      return Response.json({ error: "Title is required" }, { status: 400 });
    }

    if (title.length > 500) {
      return Response.json({ error: "Title is too long" }, { status: 400 });
    }

    if (!stars || stars < 1) {
      return Response.json({ error: "Stars must be at least 1" }, { status: 400 });
    }

    // Verify child belongs to user if specified
    if (childId) {
      const [child] = await sql`
        SELECT id FROM children 
        WHERE id = ${childId} AND user_id = ${session.user.id}
      `;
      if (!child) {
        return Response.json({ error: "Child not found" }, { status: 404 });
      }
    }

    // Verify reward belongs to user if specified
    if (linkedRewardId) {
      const [reward] = await sql`
        SELECT id FROM rewards 
        WHERE id = ${linkedRewardId} AND user_id = ${session.user.id}
      `;
      if (!reward) {
        return Response.json({ error: "Reward not found" }, { status: 404 });
      }
    }

    const [task] = await sql`
      INSERT INTO tasks (user_id, child_id, title, stars, linked_reward_id)
      VALUES (${session.user.id}, ${childId || null}, ${title.trim()}, ${stars}, ${linkedRewardId || null})
      RETURNING id, title, stars, linked_reward_id, child_id, created_at
    `;

    return Response.json({ task });
  } catch (error) {
    console.error("Error creating task:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}