export type TransactionType = "income" | "expense";

export type PaymentMethod = "cash" | "transfer" | "card" | "account";

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: string;
  room: string;
  date: string; // YYYY-MM-DD
  paymentMethod: PaymentMethod;
  note?: string;
  createdAt?: string;
}

export interface GuestHouseSettings {
  name: string;
  currency: string;
  address: string;
  phone: string;
  inn: string;
  ownerName: string;
  rooms: string[];
}

export interface VoiceParsedResult {
  rawText: string;
  type: TransactionType;
  amount: number | null;
  category: string;
  room: string;
  paymentMethod: PaymentMethod;
  date: string;
  note: string;
  confidence: number;
}
