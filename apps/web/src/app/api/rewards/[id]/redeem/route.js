import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// POST /api/rewards/[id]/redeem - Redeem a reward
export async function POST(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;

    // Get the reward details with progress
    const [rewardData] = await sql`
      SELECT r.id, r.title, r.stars_required, r.child_id,
             c.name as child_name, c.total_stars,
             COALESCE(rp.allocated_stars, 0) as allocated_stars
      FROM rewards r
      LEFT JOIN children c ON r.child_id = c.id
      LEFT JOIN reward_progress rp ON r.id = rp.reward_id AND rp.child_id = r.child_id
      WHERE r.id = ${id} AND r.user_id = ${session.user.id}
    `;

    if (!rewardData) {
      return Response.json({ error: "Reward not found" }, { status: 404 });
    }

    if (!rewardData.child_id) {
      return Response.json({ error: "Reward must be assigned to a child to redeem" }, { status: 400 });
    }

    if (rewardData.allocated_stars < rewardData.stars_required) {
      return Response.json({ 
        error: `Not enough stars allocated. Need ${rewardData.stars_required}, have ${rewardData.allocated_stars} allocated.` 
      }, { status: 400 });
    }

    if (rewardData.total_stars < rewardData.stars_required) {
      return Response.json({ 
        error: `Child doesn't have enough total stars. Need ${rewardData.stars_required}, have ${rewardData.total_stars}.` 
      }, { status: 400 });
    }

    // Use transaction to ensure data consistency
    const [redeemedReward, updatedChild] = await sql.transaction([
      // 1. Record the redeemed reward
      sql`
        INSERT INTO redeemed_rewards (user_id, child_id, reward_title, stars_spent)
        VALUES (${session.user.id}, ${rewardData.child_id}, ${rewardData.title}, ${rewardData.stars_required})
        RETURNING id, reward_title, stars_spent, redeemed_at
      `,
      
      // 2. Deduct stars from child's total
      sql`
        UPDATE children 
        SET total_stars = total_stars - ${rewardData.stars_required}, updated_at = NOW()
        WHERE id = ${rewardData.child_id} AND user_id = ${session.user.id}
        RETURNING id, name, total_stars
      `
    ]);

    // 3. Delete the reward and its progress (separate from transaction)
    await sql`
      DELETE FROM reward_progress 
      WHERE reward_id = ${id} AND user_id = ${session.user.id}
    `;

    await sql`
      DELETE FROM rewards 
      WHERE id = ${id} AND user_id = ${session.user.id}
    `;

    return Response.json({ 
      message: "Reward redeemed successfully",
      redeemedReward: redeemedReward[0],
      updatedChild: updatedChild[0]
    });
  } catch (error) {
    console.error("Error redeeming reward:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}