import { db, getPool } from "@/db";
import { sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const pool = getPool();
    if (pool) {
      await db.execute(sql`select 1`);
    }
    return Response.json({
      ok: true,
      status: "healthy",
      database: pool ? "connected" : "offline_mode",
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error("Health check error:", error);
    return Response.json({ ok: false, error: error?.message || "Health error" }, { status: 500 });
  }
}
