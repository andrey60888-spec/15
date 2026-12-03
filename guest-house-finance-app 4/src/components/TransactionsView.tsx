"use client";

import React, { useState, useMemo } from "react";
import {
  Search,
  Filter,
  ArrowDownRight,
  ArrowUpRight,
  Plus,
  Trash2,
  Calendar,
  X,
  SlidersHorizontal,
} from "lucide-react";
import { Transaction, TransactionType } from "@/types";
import { formatCurrency, formatDateRu, formatDateFull } from "@/lib/formatters";
import { DEFAULT_ROOMS, PAYMENT_METHODS } from "@/lib/constants";

interface TransactionsViewProps {
  transactions: Transaction[];
  onOpenNew: () => void;
  onEdit: (tx: Transaction) => void;
  onDelete: (id: string) => void;
}

export const TransactionsView: React.FC<TransactionsViewProps> = ({
  transactions,
  onOpenNew,
  onEdit,
  onDelete,
}) => {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "income" | "expense">("all");
  const [selectedRoom, setSelectedRoom] = useState<string>("all");
  const [selectedPeriod, setSelectedPeriod] = useState<string>("all");
  const [showFiltersModal, setShowFiltersModal] = useState(false);

  // Filter logic
  const filtered = useMemo(() => {
    const now = new Date();
    const currentMonthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

    return transactions.filter((t) => {
      // Type
      if (typeFilter !== "all" && t.type !== typeFilter) return false;

      // Room
      if (selectedRoom !== "all" && t.room !== selectedRoom) return false;

      // Period
      if (selectedPeriod === "current_month" && !t.date.startsWith(currentMonthPrefix)) return false;
      if (selectedPeriod === "today") {
        const todayStr = now.toISOString().split("T")[0];
        if (t.date !== todayStr) return false;
      }

      // Search query
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchesCategory = t.category.toLowerCase().includes(q);
        const matchesRoom = (t.room || "").toLowerCase().includes(q);
        const matchesNote = (t.note || "").toLowerCase().includes(q);
        const matchesAmount = String(t.amount).includes(q);
        if (!matchesCategory && !matchesRoom && !matchesNote && !matchesAmount) {
          return false;
        }
      }

      return true;
    });
  }, [transactions, search, typeFilter, selectedRoom, selectedPeriod]);

  // Group by date
  const groupedByDate = useMemo(() => {
    const groups: Record<string, Transaction[]> = {};
    // sort descending
    const sorted = [...filtered].sort((a, b) => b.date.localeCompare(a.date));

    sorted.forEach((t) => {
      if (!groups[t.date]) {
        groups[t.date] = [];
      }
      groups[t.date].push(t);
    });

    return groups;
  }, [filtered]);

  // Totals for current filtered view
  const sumIncome = filtered
    .filter((t) => t.type === "income")
    .reduce((s, t) => s + Number(t.amount), 0);
  const sumExpense = filtered
    .filter((t) => t.type === "expense")
    .reduce((s, t) => s + Number(t.amount), 0);
  const diff = sumIncome - sumExpense;

  const paymentLabels: Record<string, string> = {
    cash: "Наличные",
    transfer: "СБП",
    card: "Карта",
    account: "Р/С",
  };

  return (
    <div className="space-y-4 pb-24">
      {/* Top Bar */}
      <div className="flex items-center justify-between pt-1">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-black dark:text-white">
            Журнал операций
          </h1>
          <p className="text-xs text-zinc-500">
            Всего записей: {filtered.length} (из {transactions.length})
          </p>
        </div>
        <button
          onClick={onOpenNew}
          className="w-9 h-9 rounded-full bg-black text-white dark:bg-white dark:text-black flex items-center justify-center hover:opacity-90 active:scale-95 shadow-xs"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Поиск по категории, номеру, гостю..."
          className="w-full pl-10 pr-4 py-2.5 bg-zinc-100 dark:bg-zinc-800 rounded-2xl text-xs text-black dark:text-white placeholder:text-zinc-400 focus:outline-hidden border border-transparent focus:border-zinc-300 dark:focus:border-zinc-700"
        />
        {search && (
          <button
            onClick={() => setSearch("")}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-black dark:hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Segmented Filter (Все / Доходы / Расходы) */}
      <div className="flex p-1 bg-zinc-100 dark:bg-zinc-800 rounded-2xl text-xs">
        <button
          onClick={() => setTypeFilter("all")}
          className={`flex-1 py-1.5 rounded-xl font-medium transition-all ${
            typeFilter === "all"
              ? "bg-white text-black shadow-xs dark:bg-zinc-900 dark:text-white font-semibold"
              : "text-zinc-500 hover:text-black dark:hover:text-white"
          }`}
        >
          Все ({transactions.length})
        </button>
        <button
          onClick={() => setTypeFilter("income")}
          className={`flex-1 py-1.5 rounded-xl font-medium transition-all ${
            typeFilter === "income"
              ? "bg-white text-black shadow-xs dark:bg-zinc-900 dark:text-white font-semibold"
              : "text-zinc-500 hover:text-black dark:hover:text-white"
          }`}
        >
          Доходы
        </button>
        <button
          onClick={() => setTypeFilter("expense")}
          className={`flex-1 py-1.5 rounded-xl font-medium transition-all ${
            typeFilter === "expense"
              ? "bg-white text-black shadow-xs dark:bg-zinc-900 dark:text-white font-semibold"
              : "text-zinc-500 hover:text-black dark:hover:text-white"
          }`}
        >
          Расходы
        </button>
      </div>

      {/* Secondary filter chips (Period & Room) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none text-[11px]">
        <select
          value={selectedPeriod}
          onChange={(e) => setSelectedPeriod(e.target.value)}
          className="px-2.5 py-1.5 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-xl border border-zinc-200 dark:border-zinc-700 font-medium shrink-0"
        >
          <option value="all">За все время</option>
          <option value="current_month">Текущий месяц</option>
          <option value="today">Сегодня</option>
        </select>

        <select
          value={selectedRoom}
          onChange={(e) => setSelectedRoom(e.target.value)}
          className="px-2.5 py-1.5 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-xl border border-zinc-200 dark:border-zinc-700 font-medium shrink-0 max-w-[180px] truncate"
        >
          <option value="all">Все номера / объекты</option>
          {DEFAULT_ROOMS.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      {/* Subtotal bar for current filter */}
      <div className="px-3 py-2 bg-zinc-50 dark:bg-zinc-900/60 rounded-xl border border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs">
        <div className="text-zinc-500">
          Выбрано: <span className="font-semibold text-black dark:text-white">{filtered.length} оп.</span>
        </div>
        <div className="flex items-center gap-3 font-semibold">
          <span className="text-black dark:text-white">+{formatCurrency(sumIncome)}</span>
          <span className="text-zinc-500">-{formatCurrency(sumExpense)}</span>
          <span className="text-black dark:text-white font-bold border-l border-zinc-300 dark:border-zinc-700 pl-3">
            {formatCurrency(diff)}
          </span>
        </div>
      </div>

      {/* Grouped Transactions List */}
      <div className="space-y-4">
        {Object.entries(groupedByDate).map(([dateStr, items]) => (
          <div key={dateStr} className="space-y-1.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 px-1">
              {formatDateFull(dateStr)}
            </div>

            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden divide-y divide-zinc-100 dark:divide-zinc-800 shadow-xs">
              {items.map((tx) => (
                <div
                  key={tx.id}
                  onClick={() => onEdit(tx)}
                  className="p-3 flex items-center justify-between cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/60 transition-colors group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        tx.type === "income"
                          ? "bg-zinc-900 text-white dark:bg-white dark:text-black"
                          : "bg-zinc-200 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200"
                      }`}
                    >
                      {tx.type === "income" ? (
                        <ArrowDownRight className="w-4 h-4" />
                      ) : (
                        <ArrowUpRight className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-black dark:text-white truncate">
                        {tx.category}
                      </div>
                      <div className="text-[11px] text-zinc-500 truncate flex items-center gap-1.5">
                        <span>{tx.room || "Общий"}</span>
                        <span>•</span>
                        <span className="bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.2 rounded text-[10px]">
                          {paymentLabels[tx.paymentMethod] || tx.paymentMethod}
                        </span>
                      </div>
                      {tx.note && (
                        <div className="text-[10px] text-zinc-400 truncate mt-0.5">
                          {tx.note}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 ml-3">
                    <div className="text-right">
                      <div
                        className={`text-xs font-bold ${
                          tx.type === "income"
                            ? "text-black dark:text-white"
                            : "text-zinc-700 dark:text-zinc-300"
                        }`}
                      >
                        {tx.type === "income" ? "+" : "-"}
                        {formatCurrency(Number(tx.amount))}
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm("Удалить эту операцию?")) {
                          onDelete(tx.id);
                        }
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1.5 text-zinc-400 hover:text-black dark:hover:text-white transition-opacity"
                      title="Удалить"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="py-12 text-center text-zinc-400 text-xs">
            Ни одной операции не найдено по заданным фильтрам.
          </div>
        )}
      </div>
    </div>
  );
};
