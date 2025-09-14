import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// GET /api/prize-draw - Get prize draw entries for current month
export async function GET(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const url = new URL(request.url);
    const monthYear = url.searchParams.get('monthYear');
    
    const currentDate = new Date();
    const targetMonth = monthYear || `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;

    // Get prize draw entries for the specified month
    const entries = await sql`
      SELECT pde.id, pde.entries_count, pde.is_subscriber, pde.created_at,
             c.name as child_name, c.id as child_id
      FROM prize_draw_entries pde
      JOIN children c ON pde.child_id = c.id
      WHERE pde.user_id = ${session.user.id} AND pde.month_year = ${targetMonth}
      ORDER BY c.name ASC
    `;

    // Calculate total entries
    const totalEntries = entries.reduce((sum, entry) => {
      const multiplier = entry.is_subscriber ? 5 : 1;
      return sum + (entry.entries_count * multiplier);
    }, 0);

    return Response.json({ 
      entries,
      totalEntries,
      monthYear: targetMonth
    });
  } catch (error) {
    console.error("Error fetching prize draw entries:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

// POST /api/prize-draw - Update subscription status for prize draw
export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { isSubscriber } = body;

    if (typeof isSubscriber !== 'boolean') {
      return Response.json({ error: "isSubscriber must be a boolean" }, { status: 400 });
    }

    const currentDate = new Date();
    const monthYear = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;

    // Update subscription status for all entries this month
    const updatedEntries = await sql`
      UPDATE prize_draw_entries 
      SET is_subscriber = ${isSubscriber}
      WHERE user_id = ${session.user.id} AND month_year = ${monthYear}
      RETURNING id, child_id, entries_count, is_subscriber
    `;

    return Response.json({ 
      message: "Subscription status updated",
      updatedEntries,
      isSubscriber
    });
  } catch (error) {
    console.error("Error updating subscription status:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}