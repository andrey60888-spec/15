import { NextResponse } from "next/server";
import { db, getPool } from "@/db";
import { transactions } from "@/db/schema";
import { desc, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const pool = getPool();
    if (!pool) {
      return NextResponse.json({
        ok: true,
        transactions: [],
        warning: "База данных PostgreSQL не подключена (локальный режим на телефоне активен)",
      });
    }

    const items = await db.select().from(transactions).orderBy(desc(transactions.date));
    return NextResponse.json({ ok: true, transactions: items });
  } catch (error: unknown) {
    console.error("Failed to fetch transactions from DB:", error);
    return NextResponse.json({ ok: false, error: (error as Error).message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const pool = getPool();
    if (!pool) {
      return NextResponse.json(
        {
          ok: false,
          error: "DATABASE_URL не настроен. Для облачной синхронизации укажите строку PostgreSQL в переменных окружения.",
        },
        { status: 503 }
      );
    }

    const body = await req.json();
    const { id, type, amount, category, room, date, paymentMethod, note } = body;

    if (!id || !type || !amount || !category || !date) {
      return NextResponse.json({ ok: false, error: "Missing required fields" }, { status: 400 });
    }

    const inserted = await db
      .insert(transactions)
      .values({
        id,
        type,
        amount: String(amount),
        category,
        room: room || "Общий",
        date,
        paymentMethod: paymentMethod || "cash",
        note: note || "",
      })
      .onConflictDoUpdate({
        target: transactions.id,
        set: {
          type,
          amount: String(amount),
          category,
          room: room || "Общий",
          date,
          paymentMethod: paymentMethod || "cash",
          note: note || "",
          updatedAt: new Date(),
        },
      })
      .returning();

    return NextResponse.json({ ok: true, transaction: inserted[0] });
  } catch (error: unknown) {
    console.error("Failed to save transaction to DB:", error);
    return NextResponse.json({ ok: false, error: (error as Error).message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const pool = getPool();
    if (!pool) {
      return NextResponse.json({ ok: true, message: "Deleted locally" });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ ok: false, error: "Transaction ID required" }, { status: 400 });
    }

    await db.delete(transactions).where(eq(transactions.id, id));
    return NextResponse.json({ ok: true });
  } catch (error: unknown) {
    console.error("Failed to delete transaction from DB:", error);
    return NextResponse.json({ ok: false, error: (error as Error).message }, { status: 500 });
  }
}
