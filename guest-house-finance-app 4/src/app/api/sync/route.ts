import { NextResponse } from "next/server";
import { db, getPool } from "@/db";
import { transactions } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const pool = getPool();
    if (!pool) {
      return NextResponse.json({
        ok: false,
        error: "Облачная база PostgreSQL не подключена (DATABASE_URL отсутствует). Добавьте переменную в Cloudflare Pages или используйте функцию «Бэкап JSON».",
      });
    }

    const body = await req.json();
    const { localTransactions, mode } = body;

    if (!Array.isArray(localTransactions)) {
      return NextResponse.json(
        { ok: false, error: "Invalid payload: localTransactions array expected" },
        { status: 400 }
      );
    }

    if (mode === "overwrite_cloud") {
      await db.delete(transactions);
      if (localTransactions.length > 0) {
        const batch = localTransactions.map((t: any) => ({
          id: String(t.id),
          type: String(t.type),
          amount: String(t.amount),
          category: String(t.category),
          room: t.room ? String(t.room) : "Общий",
          date: String(t.date),
          paymentMethod: t.paymentMethod ? String(t.paymentMethod) : "cash",
          note: t.note ? String(t.note) : "",
        }));
        await db.insert(transactions).values(batch);
      }
    } else {
      for (const t of localTransactions) {
        await db
          .insert(transactions)
          .values({
            id: String(t.id),
            type: String(t.type),
            amount: String(t.amount),
            category: String(t.category),
            room: t.room ? String(t.room) : "Общий",
            date: String(t.date),
            paymentMethod: t.paymentMethod ? String(t.paymentMethod) : "cash",
            note: t.note ? String(t.note) : "",
          })
          .onConflictDoUpdate({
            target: transactions.id,
            set: {
              type: String(t.type),
              amount: String(t.amount),
              category: String(t.category),
              room: t.room ? String(t.room) : "Общий",
              date: String(t.date),
              paymentMethod: t.paymentMethod ? String(t.paymentMethod) : "cash",
              note: t.note ? String(t.note) : "",
              updatedAt: new Date(),
            },
          });
      }
    }

    const allInCloud = await db.select().from(transactions);
    return NextResponse.json({ ok: true, count: allInCloud.length, transactions: allInCloud });
  } catch (error: unknown) {
    console.error("Sync error:", error);
    return NextResponse.json({ ok: false, error: (error as Error).message }, { status: 500 });
  }
}
