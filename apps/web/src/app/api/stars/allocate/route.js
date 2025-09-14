import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// POST /api/stars/allocate - Manually allocate or remove stars from rewards
export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { rewardId, childId, amount, action } = body; // action: 'add' or 'remove'

    if (!rewardId || !childId) {
      return Response.json({ error: "Reward ID and Child ID are required" }, { status: 400 });
    }

    if (!amount || amount < 1) {
      return Response.json({ error: "Amount must be at least 1" }, { status: 400 });
    }

    if (!action || !['add', 'remove'].includes(action)) {
      return Response.json({ error: "Action must be 'add' or 'remove'" }, { status: 400 });
    }

    // Verify child belongs to user
    const [child] = await sql`
      SELECT id, total_stars FROM children 
      WHERE id = ${childId} AND user_id = ${session.user.id}
    `;
    if (!child) {
      return Response.json({ error: "Child not found" }, { status: 404 });
    }

    // Verify reward belongs to user
    const [reward] = await sql`
      SELECT id, title, stars_required FROM rewards 
      WHERE id = ${rewardId} AND user_id = ${session.user.id}
    `;
    if (!reward) {
      return Response.json({ error: "Reward not found" }, { status: 404 });
    }

    // Get current allocated stars and unallocated stars
    const [currentProgress] = await sql`
      SELECT allocated_stars FROM reward_progress 
      WHERE reward_id = ${rewardId} AND child_id = ${childId} AND user_id = ${session.user.id}
    `;

    const currentAllocated = currentProgress?.allocated_stars || 0;

    // Get total allocated stars for this child across all rewards
    const [allocationData] = await sql`
      SELECT COALESCE(SUM(allocated_stars), 0) as total_allocated
      FROM reward_progress 
      WHERE child_id = ${childId} AND user_id = ${session.user.id}
    `;

    const totalAllocated = parseInt(allocationData.total_allocated);
    const unallocatedStars = child.total_stars - totalAllocated;

    if (action === 'add') {
      // Check if child has enough unallocated stars
      if (unallocatedStars < amount) {
        return Response.json({ 
          error: `Not enough unallocated stars. Available: ${unallocatedStars}, Requested: ${amount}` 
        }, { status: 400 });
      }

      // Add stars to the reward
      const [updatedProgress] = await sql`
        INSERT INTO reward_progress (user_id, child_id, reward_id, allocated_stars)
        VALUES (${session.user.id}, ${childId}, ${rewardId}, ${amount})
        ON CONFLICT (user_id, child_id, reward_id)
        DO UPDATE SET 
          allocated_stars = reward_progress.allocated_stars + ${amount},
          updated_at = NOW()
        RETURNING allocated_stars
      `;

      return Response.json({ 
        message: "Stars allocated successfully",
        allocatedStars: updatedProgress.allocated_stars,
        action: 'add',
        amount
      });

    } else { // action === 'remove'
      // Check if reward has enough allocated stars
      if (currentAllocated < amount) {
        return Response.json({ 
          error: `Cannot remove more stars than allocated. Current: ${currentAllocated}, Requested: ${amount}` 
        }, { status: 400 });
      }

      const newAllocated = currentAllocated - amount;

      if (newAllocated === 0) {
        // Remove the progress record entirely
        await sql`
          DELETE FROM reward_progress 
          WHERE reward_id = ${rewardId} AND child_id = ${childId} AND user_id = ${session.user.id}
        `;

        return Response.json({ 
          message: "Stars removed successfully",
          allocatedStars: 0,
          action: 'remove',
          amount
        });
      } else {
        // Update the progress record
        const [updatedProgress] = await sql`
          UPDATE reward_progress 
          SET allocated_stars = ${newAllocated}, updated_at = NOW()
          WHERE reward_id = ${rewardId} AND child_id = ${childId} AND user_id = ${session.user.id}
          RETURNING allocated_stars
        `;

        return Response.json({ 
          message: "Stars removed successfully",
          allocatedStars: updatedProgress.allocated_stars,
          action: 'remove',
          amount
        });
      }
    }
  } catch (error) {
    console.error("Error allocating stars:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}