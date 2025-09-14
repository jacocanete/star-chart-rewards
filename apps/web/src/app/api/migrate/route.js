import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// POST /api/migrate - Migrate localStorage data to database
export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { childName, tasks = [], rewards = [], totalStars = 0, rewardProgress = {} } = body;

    if (!childName || childName.trim().length === 0) {
      return Response.json({ error: "Child name is required" }, { status: 400 });
    }

    // Check if user already has children to prevent duplicate migrations
    const existingChildren = await sql`
      SELECT COUNT(*) as count FROM children 
      WHERE user_id = ${session.user.id}
    `;

    if (existingChildren[0].count > 0) {
      return Response.json({ 
        error: "Migration already completed. Children already exist for this account." 
      }, { status: 400 });
    }

    // Create the child
    const [child] = await sql`
      INSERT INTO children (user_id, name, total_stars)
      VALUES (${session.user.id}, ${childName.trim()}, ${totalStars})
      RETURNING id, name, total_stars
    `;

    let migratedTasks = [];
    let migratedRewards = [];
    let migratedProgress = [];

    // Migrate rewards first (needed for task linking)
    if (rewards.length > 0) {
      for (const reward of rewards) {
        if (reward.text && reward.stars > 0) {
          const [migratedReward] = await sql`
            INSERT INTO rewards (user_id, child_id, title, stars_required)
            VALUES (${session.user.id}, ${child.id}, ${reward.text}, ${reward.stars})
            RETURNING id, title, stars_required
          `;
          
          migratedRewards.push({
            originalId: reward.id,
            newId: migratedReward.id,
            title: migratedReward.title,
            stars_required: migratedReward.stars_required
          });

          // Migrate reward progress if it exists
          const progressKey = reward.id.toString();
          if (rewardProgress[progressKey] && rewardProgress[progressKey] > 0) {
            const [progress] = await sql`
              INSERT INTO reward_progress (user_id, child_id, reward_id, allocated_stars)
              VALUES (${session.user.id}, ${child.id}, ${migratedReward.id}, ${rewardProgress[progressKey]})
              RETURNING allocated_stars
            `;
            migratedProgress.push({
              rewardId: migratedReward.id,
              allocatedStars: progress.allocated_stars
            });
          }
        }
      }
    }

    // Migrate tasks
    if (tasks.length > 0) {
      for (const task of tasks) {
        if (task.text && task.stars > 0) {
          // Find the new reward ID if the task was linked
          let linkedRewardId = null;
          if (task.linkedRewardId) {
            const linkedReward = migratedRewards.find(r => r.originalId === task.linkedRewardId);
            linkedRewardId = linkedReward ? linkedReward.newId : null;
          }

          const [migratedTask] = await sql`
            INSERT INTO tasks (user_id, child_id, title, stars, linked_reward_id)
            VALUES (${session.user.id}, ${child.id}, ${task.text}, ${task.stars}, ${linkedRewardId})
            RETURNING id, title, stars, linked_reward_id
          `;
          
          migratedTasks.push({
            originalId: task.id,
            newId: migratedTask.id,
            title: migratedTask.title,
            stars: migratedTask.stars,
            linkedRewardId: migratedTask.linked_reward_id
          });
        }
      }
    }

    return Response.json({ 
      message: "Data migrated successfully",
      migratedChild: child,
      migratedTasks,
      migratedRewards,
      migratedProgress,
      summary: {
        childName: child.name,
        totalStars: child.total_stars,
        tasksCount: migratedTasks.length,
        rewardsCount: migratedRewards.length,
        progressCount: migratedProgress.length
      }
    });

  } catch (error) {
    console.error("Error migrating data:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}