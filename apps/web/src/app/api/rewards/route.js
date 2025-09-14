import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// GET /api/rewards - Get all rewards for the authenticated user
export async function GET(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const url = new URL(request.url);
    const childId = url.searchParams.get('childId');

    let rewards;
    if (childId) {
      // Get rewards and their progress for a specific child
      rewards = await sql`
        SELECT r.id, r.title, r.stars_required, r.child_id, r.created_at,
               c.name as child_name,
               COALESCE(rp.allocated_stars, 0) as allocated_stars
        FROM rewards r
        LEFT JOIN children c ON r.child_id = c.id
        LEFT JOIN reward_progress rp ON r.id = rp.reward_id AND rp.child_id = r.child_id
        WHERE r.user_id = ${session.user.id} AND r.child_id = ${childId}
        ORDER BY r.created_at DESC
      `;
    } else {
      // Get all rewards with progress for all children
      rewards = await sql`
        SELECT r.id, r.title, r.stars_required, r.child_id, r.created_at,
               c.name as child_name,
               COALESCE(rp.allocated_stars, 0) as allocated_stars
        FROM rewards r
        LEFT JOIN children c ON r.child_id = c.id
        LEFT JOIN reward_progress rp ON r.id = rp.reward_id AND rp.child_id = r.child_id
        WHERE r.user_id = ${session.user.id}
        ORDER BY r.created_at DESC
      `;
    }

    return Response.json({ rewards });
  } catch (error) {
    console.error("Error fetching rewards:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

// POST /api/rewards - Create a new reward
export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { title, starsRequired, childId } = body;

    if (!title || title.trim().length === 0) {
      return Response.json({ error: "Title is required" }, { status: 400 });
    }

    if (title.length > 500) {
      return Response.json({ error: "Title is too long" }, { status: 400 });
    }

    if (!starsRequired || starsRequired < 1) {
      return Response.json({ error: "Stars required must be at least 1" }, { status: 400 });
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

    const [reward] = await sql`
      INSERT INTO rewards (user_id, child_id, title, stars_required)
      VALUES (${session.user.id}, ${childId || null}, ${title.trim()}, ${starsRequired})
      RETURNING id, title, stars_required, child_id, created_at
    `;

    return Response.json({ reward });
  } catch (error) {
    console.error("Error creating reward:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}