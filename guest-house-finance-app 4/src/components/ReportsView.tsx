"use client";

import React, { useState, useMemo } from "react";
import {
  BarChart3,
  Calendar,
  Layers,
  Building,
  FileSpreadsheet,
  FileText,
  TrendingUp,
  Percent,
  DollarSign,
  ArrowDownRight,
  ArrowUpRight,
} from "lucide-react";
import { Transaction, GuestHouseSettings } from "@/types";
import { formatCurrency } from "@/lib/formatters";

type ReportTab = "months" | "years" | "categories" | "rooms";

interface ReportsViewProps {
  transactions: Transaction[];
  settings: GuestHouseSettings;
  onExportExcel: () => void;
  onExportPdf: () => void;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  transactions,
  settings,
  onExportExcel,
  onExportPdf,
}) => {
  const [reportType, setReportType] = useState<ReportTab>("months");
  const [filterYear, setFilterYear] = useState<string>("all");

  // Available years
  const availableYears = useMemo(() => {
    const years = new Set<string>();
    transactions.forEach((t) => {
      const y = t.date.slice(0, 4);
      if (y) years.add(y);
    });
    return Array.from(years).sort().reverse();
  }, [transactions]);

  // Filtered transactions for the report
  const activeTx = useMemo(() => {
    if (filterYear === "all") return transactions;
    return transactions.filter((t) => t.date.startsWith(filterYear));
  }, [transactions, filterYear]);

  // Overall totals
  const totalIncome = activeTx
    .filter((t) => t.type === "income")
    .reduce((s, t) => s + Number(t.amount), 0);
  const totalExpense = activeTx
    .filter((t) => t.type === "expense")
    .reduce((s, t) => s + Number(t.amount), 0);
  const netProfit = totalIncome - totalExpense;
  const margin = totalIncome > 0 ? ((netProfit / totalIncome) * 100).toFixed(1) : "0";

  // 1. Monthly Breakdown Data
  const monthlyData = useMemo(() => {
    const map: Record<string, { income: number; expense: number }> = {};
    activeTx.forEach((t) => {
      const ym = t.date.slice(0, 7);
      if (!map[ym]) map[ym] = { income: 0, expense: 0 };
      if (t.type === "income") {
        map[ym].income += Number(t.amount);
      } else {
        map[ym].expense += Number(t.amount);
      }
    });

    const monthNames = [
      "Янв",
      "Фев",
      "Мар",
      "Апр",
      "Май",
      "Июн",
      "Июл",
      "Авг",
      "Сен",
      "Окт",
      "Ноя",
      "Дек",
    ];

    return Object.entries(map)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([ym, data]) => {
        const [y, m] = ym.split("-");
        const monthIndex = parseInt(m, 10) - 1;
        const label = `${monthNames[monthIndex]} ${y.slice(2)}`;
        const profit = data.income - data.expense;
        const mMargin = data.income > 0 ? ((profit / data.income) * 100).toFixed(0) : "0";
        return {
          ym,
          label,
          income: data.income,
          expense: data.expense,
          profit,
          margin: mMargin,
        };
      });
  }, [activeTx]);

  // 2. Annual Breakdown Data
  const annualData = useMemo(() => {
    const map: Record<string, { income: number; expense: number; count: number }> = {};
    transactions.forEach((t) => {
      const y = t.date.slice(0, 4);
      if (!map[y]) map[y] = { income: 0, expense: 0, count: 0 };
      map[y].count++;
      if (t.type === "income") {
        map[y].income += Number(t.amount);
      } else {
        map[y].expense += Number(t.amount);
      }
    });

    return Object.entries(map)
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([year, data]) => {
        const profit = data.income - data.expense;
        const aMargin = data.income > 0 ? ((profit / data.income) * 100).toFixed(1) : "0";
        return {
          year,
          income: data.income,
          expense: data.expense,
          profit,
          margin: aMargin,
          count: data.count,
        };
      });
  }, [transactions]);

  // 3. Category Breakdown Data
  const categoryData = useMemo(() => {
    const incomeCats: Record<string, number> = {};
    const expenseCats: Record<string, number> = {};

    activeTx.forEach((t) => {
      const val = Number(t.amount);
      if (t.type === "income") {
        incomeCats[t.category] = (incomeCats[t.category] || 0) + val;
      } else {
        expenseCats[t.category] = (expenseCats[t.category] || 0) + val;
      }
    });

    const sortedIncome = Object.entries(incomeCats)
      .sort((a, b) => b[1] - a[1])
      .map(([cat, amount]) => ({
        category: cat,
        amount,
        pct: totalIncome > 0 ? (amount / totalIncome) * 100 : 0,
      }));

    const sortedExpense = Object.entries(expenseCats)
      .sort((a, b) => b[1] - a[1])
      .map(([cat, amount]) => ({
        category: cat,
        amount,
        pct: totalExpense > 0 ? (amount / totalExpense) * 100 : 0,
      }));

    return { income: sortedIncome, expense: sortedExpense };
  }, [activeTx, totalIncome, totalExpense]);

  // 4. Room Revenue Data
  const roomData = useMemo(() => {
    const map: Record<string, { income: number; expense: number }> = {};
    activeTx.forEach((t) => {
      const r = t.room || "Общий";
      if (!map[r]) map[r] = { income: 0, expense: 0 };
      if (t.type === "income") {
        map[r].income += Number(t.amount);
      } else {
        map[r].expense += Number(t.amount);
      }
    });

    return Object.entries(map)
      .sort((a, b) => b[1].income - a[1].income)
      .map(([room, data]) => ({
        room,
        income: data.income,
        expense: data.expense,
        profit: data.income - data.expense,
        pct: totalIncome > 0 ? (data.income / totalIncome) * 100 : 0,
      }));
  }, [activeTx, totalIncome]);

  // Max value for scaling monthly chart
  const maxMonthlyVal = useMemo(() => {
    let max = 1;
    monthlyData.forEach((m) => {
      if (m.income > max) max = m.income;
      if (m.expense > max) max = m.expense;
    });
    return max;
  }, [monthlyData]);

  return (
    <div className="space-y-4 pb-24">
      {/* Top Header */}
      <div className="flex items-center justify-between pt-1">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-black dark:text-white">
            Аналитика и отчеты
          </h1>
          <p className="text-xs text-zinc-500">
            Финансовые показатели гостевого дома
          </p>
        </div>

        {/* Quick Export actions */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={onExportExcel}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-black dark:text-white rounded-xl text-xs font-medium transition-colors"
            title="Выгрузить в Excel"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Excel</span>
          </button>
          <button
            onClick={onExportPdf}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-black hover:bg-zinc-800 text-white dark:bg-white dark:hover:bg-zinc-200 dark:text-black rounded-xl text-xs font-semibold transition-colors"
            title="Выгрузить в PDF"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>PDF</span>
          </button>
        </div>
      </div>

      {/* KPI Overview Strip */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-3">
          <div className="flex items-center justify-between text-[11px] text-zinc-500 font-medium">
            <span>Выручка</span>
            <ArrowDownRight className="w-3.5 h-3.5 text-black dark:text-white" />
          </div>
          <div className="text-lg font-bold text-black dark:text-white mt-1">
            {formatCurrency(totalIncome)}
          </div>
        </div>

        <div className="bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-3">
          <div className="flex items-center justify-between text-[11px] text-zinc-500 font-medium">
            <span>Расходы</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400" />
          </div>
          <div className="text-lg font-bold text-zinc-700 dark:text-zinc-300 mt-1">
            {formatCurrency(totalExpense)}
          </div>
        </div>

        <div className="bg-black dark:bg-white text-white dark:text-black rounded-2xl p-3">
          <div className="text-[11px] text-zinc-400 dark:text-zinc-600 font-medium">
            Чистая прибыль
          </div>
          <div className="text-lg font-extrabold mt-1">
            {formatCurrency(netProfit)}
          </div>
        </div>

        <div className="bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-3">
          <div className="text-[11px] text-zinc-500 font-medium">Рентабельность</div>
          <div className="text-lg font-bold text-black dark:text-white mt-1">
            {margin}%
          </div>
        </div>
      </div>

      {/* Subtab Segmented Control */}
      <div className="grid grid-cols-4 p-1 bg-zinc-100 dark:bg-zinc-800 rounded-2xl text-[11px]">
        <button
          onClick={() => setReportType("months")}
          className={`py-1.5 rounded-xl font-medium transition-all text-center ${
            reportType === "months"
              ? "bg-white text-black shadow-xs dark:bg-zinc-900 dark:text-white font-semibold"
              : "text-zinc-500 hover:text-black dark:hover:text-white"
          }`}
        >
          Месяцы
        </button>
        <button
          onClick={() => setReportType("years")}
          className={`py-1.5 rounded-xl font-medium transition-all text-center ${
            reportType === "years"
              ? "bg-white text-black shadow-xs dark:bg-zinc-900 dark:text-white font-semibold"
              : "text-zinc-500 hover:text-black dark:hover:text-white"
          }`}
        >
          Года
        </button>
        <button
          onClick={() => setReportType("categories")}
          className={`py-1.5 rounded-xl font-medium transition-all text-center ${
            reportType === "categories"
              ? "bg-white text-black shadow-xs dark:bg-zinc-900 dark:text-white font-semibold"
              : "text-zinc-500 hover:text-black dark:hover:text-white"
          }`}
        >
          Статьи
        </button>
        <button
          onClick={() => setReportType("rooms")}
          className={`py-1.5 rounded-xl font-medium transition-all text-center ${
            reportType === "rooms"
              ? "bg-white text-black shadow-xs dark:bg-zinc-900 dark:text-white font-semibold"
              : "text-zinc-500 hover:text-black dark:hover:text-white"
          }`}
        >
          Номера
        </button>
      </div>

      {/* Year Filter */}
      {availableYears.length > 1 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          <span className="text-[11px] text-zinc-400 shrink-0">Период:</span>
          <button
            onClick={() => setFilterYear("all")}
            className={`px-2.5 py-1 rounded-xl text-xs font-medium border transition-colors ${
              filterYear === "all"
                ? "bg-black text-white dark:bg-white dark:text-black border-transparent"
                : "bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700"
            }`}
          >
            Все время
          </button>
          {availableYears.map((yr) => (
            <button
              key={yr}
              onClick={() => setFilterYear(yr)}
              className={`px-2.5 py-1 rounded-xl text-xs font-medium border transition-colors ${
                filterYear === yr
                  ? "bg-black text-white dark:bg-white dark:text-black border-transparent"
                  : "bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700"
              }`}
            >
              {yr} год
            </button>
          ))}
        </div>
      )}

      {/* 1. REPORT: BY MONTHS */}
      {reportType === "months" && (
        <div className="space-y-4">
          {/* Visual Bar Chart */}
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                Динамика доходов и расходов
              </span>
              <div className="flex items-center gap-3 text-[10px]">
                <span className="flex items-center gap-1 text-black dark:text-white font-semibold">
                  <span className="w-2.5 h-2.5 bg-black dark:bg-white rounded-xs" /> Доходы
                </span>
                <span className="flex items-center gap-1 text-zinc-400 font-medium">
                  <span className="w-2.5 h-2.5 bg-zinc-400 rounded-xs" /> Расходы
                </span>
              </div>
            </div>

            {/* SVG/CSS Bar Chart */}
            <div className="h-44 flex items-end gap-2 pt-6 pb-2 border-b border-zinc-100 dark:border-zinc-800">
              {monthlyData.map((m) => {
                const incHeight = maxMonthlyVal > 0 ? (m.income / maxMonthlyVal) * 100 : 0;
                const expHeight = maxMonthlyVal > 0 ? (m.expense / maxMonthlyVal) * 100 : 0;
                return (
                  <div key={m.ym} className="flex-1 flex flex-col items-center h-full justify-end group">
                    <div className="w-full flex items-end justify-center gap-1 h-32">
                      {/* Income Bar */}
                      <div
                        className="w-1/2 bg-black dark:bg-white rounded-t-sm transition-all group-hover:opacity-80"
                        style={{ height: `${Math.max(incHeight, 4)}%` }}
                        title={`Доход: ${formatCurrency(m.income)}`}
                      />
                      {/* Expense Bar */}
                      <div
                        className="w-1/2 bg-zinc-300 dark:bg-zinc-700 rounded-t-sm transition-all group-hover:opacity-80"
                        style={{ height: `${Math.max(expHeight, 4)}%` }}
                        title={`Расход: ${formatCurrency(m.expense)}`}
                      />
                    </div>
                    <span className="text-[10px] text-zinc-500 font-medium mt-2 truncate w-full text-center">
                      {m.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Monthly Table Details */}
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden shadow-xs">
            <div className="p-3 border-b border-zinc-100 dark:border-zinc-800">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                Помесячный отчет
              </span>
            </div>
            <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {monthlyData.map((m) => (
                <div key={m.ym} className="p-3.5 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-semibold text-black dark:text-white">{m.label}</div>
                    <div className="text-[11px] text-zinc-500 mt-0.5">
                      Доход: {formatCurrency(m.income)} • Расход: {formatCurrency(m.expense)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-black dark:text-white">
                      {formatCurrency(m.profit)}
                    </div>
                    <div className="text-[10px] text-zinc-400">
                      Рентабельность {m.margin}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. REPORT: BY YEARS */}
      {reportType === "years" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden shadow-xs">
            <div className="p-3 border-b border-zinc-100 dark:border-zinc-800">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                Годовые результаты
              </span>
            </div>
            <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {annualData.map((y) => (
                <div key={y.year} className="p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-base font-bold text-black dark:text-white">
                      {y.year} год
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                      {y.count} операций
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-1 text-xs">
                    <div className="p-2 rounded-xl bg-zinc-50 dark:bg-zinc-800/50">
                      <div className="text-[10px] text-zinc-400">Выручка</div>
                      <div className="font-bold text-black dark:text-white mt-0.5">
                        {formatCurrency(y.income)}
                      </div>
                    </div>
                    <div className="p-2 rounded-xl bg-zinc-50 dark:bg-zinc-800/50">
                      <div className="text-[10px] text-zinc-400">Расходы</div>
                      <div className="font-bold text-zinc-700 dark:text-zinc-300 mt-0.5">
                        {formatCurrency(y.expense)}
                      </div>
                    </div>
                    <div className="p-2 rounded-xl bg-black text-white dark:bg-white dark:text-black">
                      <div className="text-[10px] text-zinc-300 dark:text-zinc-600">Прибыль</div>
                      <div className="font-bold mt-0.5">{formatCurrency(y.profit)}</div>
                    </div>
                  </div>

                  <div className="text-[11px] text-zinc-500 pt-1 flex justify-between">
                    <span>Рентабельность бизнеса:</span>
                    <span className="font-semibold text-black dark:text-white">{y.margin}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 3. REPORT: BY CATEGORIES */}
      {reportType === "categories" && (
        <div className="space-y-4">
          {/* Income categories */}
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-black dark:text-white">
                Источники доходов
              </span>
              <span className="text-xs font-bold text-black dark:text-white">
                {formatCurrency(totalIncome)}
              </span>
            </div>

            <div className="space-y-3">
              {categoryData.income.map((c) => (
                <div key={c.category} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-black dark:text-white truncate max-w-[210px]">
                      {c.category}
                    </span>
                    <span className="font-bold text-black dark:text-white">
                      {formatCurrency(c.amount)} ({c.pct.toFixed(0)}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-black dark:bg-white rounded-full transition-all"
                      style={{ width: `${c.pct}%` }}
                    />
                  </div>
                </div>
              ))}
              {categoryData.income.length === 0 && (
                <div className="text-xs text-zinc-400 py-3 text-center">Нет доходов за период</div>
              )}
            </div>
          </div>

          {/* Expense categories */}
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-black dark:text-white">
                Статьи расходов
              </span>
              <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
                {formatCurrency(totalExpense)}
              </span>
            </div>

            <div className="space-y-3">
              {categoryData.expense.map((c) => (
                <div key={c.category} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-black dark:text-white truncate max-w-[210px]">
                      {c.category}
                    </span>
                    <span className="font-bold text-zinc-700 dark:text-zinc-300">
                      {formatCurrency(c.amount)} ({c.pct.toFixed(0)}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-zinc-400 dark:bg-zinc-600 rounded-full transition-all"
                      style={{ width: `${c.pct}%` }}
                    />
                  </div>
                </div>
              ))}
              {categoryData.expense.length === 0 && (
                <div className="text-xs text-zinc-400 py-3 text-center">Нет расходов за период</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 4. REPORT: BY ROOMS */}
      {reportType === "rooms" && (
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden shadow-xs">
          <div className="p-3 border-b border-zinc-100 dark:border-zinc-800">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">
              Доходность номерного фонда
            </span>
          </div>

          <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {roomData.map((r) => (
              <div key={r.room} className="p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-black dark:text-white">
                    {r.room}
                  </span>
                  <span className="text-xs font-bold text-black dark:text-white">
                    {formatCurrency(r.income)}
                  </span>
                </div>

                <div className="w-full h-2 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-black dark:bg-white rounded-full transition-all"
                    style={{ width: `${r.pct}%` }}
                  />
                </div>

                <div className="flex justify-between text-[11px] text-zinc-500 pt-0.5">
                  <span>Доля в выручке: {r.pct.toFixed(1)}%</span>
                  <span>Прибыль: {formatCurrency(r.profit)}</span>
                </div>
              </div>
            ))}
            {roomData.length === 0 && (
              <div className="p-6 text-center text-xs text-zinc-400">Данных по номерам нет</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
