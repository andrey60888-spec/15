"use client";

import React from "react";
import {
  TrendingUp,
  TrendingDown,
  ArrowDownRight,
  ArrowUpRight,
  Mic,
  Plus,
  Building2,
  Calendar,
  Sparkles,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";
import { Transaction, GuestHouseSettings } from "@/types";
import { formatCurrency, formatDateRu } from "@/lib/formatters";

interface HomeViewProps {
  transactions: Transaction[];
  settings: GuestHouseSettings;
  onOpenVoice: () => void;
  onOpenNew: () => void;
  onSelectTab: (tab: any) => void;
  onSelectTransaction: (tx: Transaction) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  transactions,
  settings,
  onOpenVoice,
  onOpenNew,
  onSelectTab,
  onSelectTransaction,
}) => {
  const now = new Date();
  const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  // Filter transactions for current month
  const currentMonthTx = transactions.filter((t) => t.date.startsWith(currentMonthKey));

  const totalMonthIncome = currentMonthTx
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const totalMonthExpense = currentMonthTx
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const monthNetProfit = totalMonthIncome - totalMonthExpense;
  const monthMargin = totalMonthIncome > 0 ? ((monthNetProfit / totalMonthIncome) * 100).toFixed(0) : "0";

  // Overall all-time balance
  const allTimeIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + Number(t.amount), 0);
  const allTimeExpense = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + Number(t.amount), 0);
  const allTimeBalance = allTimeIncome - allTimeExpense;

  // Revenue by room this month
  const roomRevenues: Record<string, number> = {};
  currentMonthTx
    .filter((t) => t.type === "income")
    .forEach((t) => {
      const room = t.room || "Общий";
      roomRevenues[room] = (roomRevenues[room] || 0) + Number(t.amount);
    });

  const sortedRooms = Object.entries(roomRevenues).sort((a, b) => b[1] - a[1]);

  // Recent 6 transactions
  const recent = [...transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);

  const monthNames = [
    "Январь",
    "Февраль",
    "Март",
    "Апрель",
    "Май",
    "Июнь",
    "Июль",
    "Август",
    "Сентябрь",
    "Октябрь",
    "Ноябрь",
    "Декабрь",
  ];
  const currentMonthName = monthNames[now.getMonth()];

  return (
    <div className="space-y-5 pb-24">
      {/* Header section */}
      <div className="flex items-center justify-between pt-1">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-zinc-500 font-medium">
            <Building2 className="w-3.5 h-3.5" />
            <span>Учет гостевого дома</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-black dark:text-white mt-0.5">
            {settings.name}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenNew}
            className="w-9 h-9 rounded-full bg-black text-white dark:bg-white dark:text-black flex items-center justify-center hover:opacity-90 active:scale-95 transition-all shadow-xs"
            title="Новая операция"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Balance Card (Monochrome Luxury Card) */}
      <div className="relative overflow-hidden rounded-3xl bg-black text-white dark:bg-zinc-900 border border-zinc-800 p-5 shadow-lg">
        <div className="flex items-center justify-between text-zinc-400 text-xs">
          <span className="font-medium uppercase tracking-wider">Чистая прибыль ({currentMonthName})</span>
          <span className="flex items-center gap-1 bg-zinc-800 text-zinc-300 px-2.5 py-0.5 rounded-full text-[11px]">
            Рентабельность {monthMargin}%
          </span>
        </div>

        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-3xl font-extrabold tracking-tight">
            {formatCurrency(monthNetProfit)}
          </span>
        </div>

        {/* Month In/Out Breakdown */}
        <div className="grid grid-cols-2 gap-3 mt-5 pt-4 border-t border-zinc-800/80">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-zinc-800 flex items-center justify-center text-white">
              <ArrowDownRight className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[11px] text-zinc-400">Доходы ({currentMonthName})</div>
              <div className="text-sm font-bold text-white">
                +{formatCurrency(totalMonthIncome)}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-zinc-800 flex items-center justify-center text-zinc-300">
              <ArrowUpRight className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[11px] text-zinc-400">Расходы ({currentMonthName})</div>
              <div className="text-sm font-bold text-zinc-200">
                -{formatCurrency(totalMonthExpense)}
              </div>
            </div>
          </div>
        </div>

        {/* Local device status pill */}
        <div className="mt-3.5 pt-3 border-t border-zinc-800/50 flex items-center justify-between text-[11px] text-zinc-400">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-zinc-300" />
            База на телефоне: {transactions.length} записей
          </span>
          <span className="text-zinc-500">Баланс всего: {formatCurrency(allTimeBalance)}</span>
        </div>
      </div>

      {/* Voice Assistant Promo Action Banner */}
      <div
        onClick={onOpenVoice}
        className="cursor-pointer group relative overflow-hidden rounded-2xl bg-zinc-100 hover:bg-zinc-200/80 dark:bg-zinc-800/60 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 p-4 transition-all active:scale-98"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
              <Mic className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-black dark:text-white">
                  Голосовой ввод
                </span>
                <span className="px-1.5 py-0.2 bg-zinc-300 dark:bg-zinc-700 text-[9px] font-semibold rounded text-zinc-800 dark:text-zinc-200">
                  AI голос
                </span>
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
                «Доход проживание люкс 18000 перевод»
              </p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-zinc-400 group-hover:translate-x-1 transition-transform" />
        </div>
      </div>

      {/* Revenue by Room / Objects this month */}
      {sortedRooms.length > 0 && (
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
              Выручка по номерам ({currentMonthName})
            </h2>
            <button
              onClick={() => onSelectTab("reports")}
              className="text-xs font-medium text-black dark:text-white flex items-center hover:underline"
            >
              Отчеты <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2.5">
            {sortedRooms.slice(0, 4).map(([roomName, rev]) => {
              const pct = totalMonthIncome > 0 ? (rev / totalMonthIncome) * 100 : 0;
              return (
                <div key={roomName} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-black dark:text-white truncate max-w-[200px]">
                      {roomName}
                    </span>
                    <span className="font-bold text-zinc-900 dark:text-zinc-100">
                      {formatCurrency(rev)} ({pct.toFixed(0)}%)
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-black dark:bg-white rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(pct, 100)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Recent Transactions Section */}
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
            Последние операции
          </h2>
          <button
            onClick={() => onSelectTab("transactions")}
            className="text-xs font-medium text-black dark:text-white flex items-center hover:underline"
          >
            Все ({transactions.length}) <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
          {recent.map((tx) => (
            <div
              key={tx.id}
              onClick={() => onSelectTransaction(tx)}
              className="py-2.5 flex items-center justify-between cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/50 -mx-2 px-2 rounded-xl transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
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
                  <div className="text-[11px] text-zinc-500 truncate">
                    {tx.room || "Общий"} • {formatDateRu(tx.date)}
                  </div>
                </div>
              </div>

              <div className="text-right shrink-0 ml-2">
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
                {tx.note && (
                  <div className="text-[10px] text-zinc-400 truncate max-w-[100px]">
                    {tx.note}
                  </div>
                )}
              </div>
            </div>
          ))}

          {recent.length === 0 && (
            <div className="py-8 text-center text-zinc-400 text-xs">
              Записей пока нет. Добавьте первую операцию кнопкой «+» или голосом!
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
