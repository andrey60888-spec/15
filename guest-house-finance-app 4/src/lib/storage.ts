import { Transaction, GuestHouseSettings } from "@/types";
import { generateInitialTransactions } from "./demoData";
import { DEFAULT_SETTINGS } from "./constants";

const STORAGE_KEY_TX = "guesthouse_transactions_v1";
const STORAGE_KEY_SETTINGS = "guesthouse_settings_v1";
const STORAGE_KEY_INIT = "guesthouse_initialized_v1";

export function loadLocalTransactions(): Transaction[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = localStorage.getItem(STORAGE_KEY_TX);
    if (!raw) {
      // First time loading - initialize with demo transactions
      const initial = generateInitialTransactions();
      saveLocalTransactions(initial);
      localStorage.setItem(STORAGE_KEY_INIT, "true");
      return initial;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error("Error reading transactions from local storage:", err);
    return [];
  }
}

export function saveLocalTransactions(transactions: Transaction[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY_TX, JSON.stringify(transactions));
  } catch (err) {
    console.error("Error saving transactions to local storage:", err);
  }
}

export function loadLocalSettings(): GuestHouseSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SETTINGS);
    if (!raw) {
      saveLocalSettings(DEFAULT_SETTINGS);
      return DEFAULT_SETTINGS;
    }
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveLocalSettings(settings: GuestHouseSettings): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
  } catch (err) {
    console.error("Error saving settings to local storage:", err);
  }
}

export function exportBackupJSON(transactions: Transaction[], settings: GuestHouseSettings): void {
  const data = {
    appName: "GuestHouse iOS Accounting",
    version: "1.0",
    exportedAt: new Date().toISOString(),
    settings,
    transactions,
  };
  const jsonStr = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const dateStr = new Date().toISOString().split("T")[0];
  a.href = url;
  a.download = `guesthouse_backup_${dateStr}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function resetToDemoData(): Transaction[] {
  const fresh = generateInitialTransactions();
  saveLocalTransactions(fresh);
  return fresh;
}
