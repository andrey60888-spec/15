import { pgTable, text, serial, timestamp, numeric, boolean } from "drizzle-orm/pg-core";

export const transactions = pgTable("transactions", {
  id: text("id").primaryKey(),
  type: text("type").notNull(), // 'income' | 'expense'
  amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
  category: text("category").notNull(),
  room: text("room"), // Room name or "Общий"
  date: text("date").notNull(), // YYYY-MM-DD
  paymentMethod: text("payment_method").notNull().default("cash"), // 'cash' | 'transfer' | 'card' | 'account'
  note: text("note"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const guestHouseSettings = pgTable("guest_house_settings", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().default("Гостевой дом «Уютный Берег»"),
  currency: text("currency").notNull().default("₽"),
  address: text("address").default("ул. Приморская, 12"),
  inn: text("inn"),
  phone: text("phone"),
  syncEnabled: boolean("sync_enabled").default(true),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
