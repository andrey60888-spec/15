"use client";

import React from "react";
import { Transaction, GuestHouseSettings } from "@/types";
import { formatCurrency, formatDateRu } from "@/lib/formatters";

interface PdfReportProps {
  transactions: Transaction[];
  settings: GuestHouseSettings;
  periodTitle: string;
}

export const PdfReportTemplate: React.FC<PdfReportProps> = ({
  transactions,
  settings,
  periodTitle,
}) => {
  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const totalExpense = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const netProfit = totalIncome - totalExpense;
  const margin = totalIncome > 0 ? ((netProfit / totalIncome) * 100).toFixed(1) : "0";

  // Category breakdowns
  const incomeCats: Record<string, number> = {};
  const expenseCats: Record<string, number> = {};

  transactions.forEach((t) => {
    const val = Number(t.amount);
    if (t.type === "income") {
      incomeCats[t.category] = (incomeCats[t.category] || 0) + val;
    } else {
      expenseCats[t.category] = (expenseCats[t.category] || 0) + val;
    }
  });

  const sortedIncomeCats = Object.entries(incomeCats).sort((a, b) => b[1] - a[1]);
  const sortedExpenseCats = Object.entries(expenseCats).sort((a, b) => b[1] - a[1]);

  return (
    <div
      id="pdf-report-root"
      style={{
        width: "794px",
        minHeight: "1123px",
        padding: "40px 48px",
        background: "#ffffff",
        color: "#18181b",
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      }}
      className="text-black bg-white"
    >
      {/* Header */}
      <div className="border-b-2 border-black pb-4 mb-6 flex justify-between items-start">
        <div>
          <span className="text-xs uppercase tracking-widest text-zinc-500 font-semibold block">
            Финансовый отчет гостевого дома
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-black mt-1">
            {settings.name}
          </h1>
          <p className="text-xs text-zinc-600 mt-1">
            {settings.address} | Тел: {settings.phone}
          </p>
        </div>
        <div className="text-right">
          <div className="inline-block px-3 py-1 bg-zinc-900 text-white text-xs font-medium rounded">
            {periodTitle}
          </div>
          <p className="text-[11px] text-zinc-500 mt-2">
            Дата формирования: {new Date().toLocaleDateString("ru-RU")}
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        <div className="p-3 border border-zinc-300 rounded bg-zinc-50">
          <div className="text-[10px] text-zinc-500 uppercase font-semibold">Доходы (Выручка)</div>
          <div className="text-lg font-bold text-black mt-1">{formatCurrency(totalIncome)}</div>
        </div>
        <div className="p-3 border border-zinc-300 rounded bg-zinc-50">
          <div className="text-[10px] text-zinc-500 uppercase font-semibold">Расходы</div>
          <div className="text-lg font-bold text-zinc-800 mt-1">{formatCurrency(totalExpense)}</div>
        </div>
        <div className="p-3 border border-zinc-900 rounded bg-zinc-900 text-white">
          <div className="text-[10px] text-zinc-300 uppercase font-semibold">Чистая прибыль</div>
          <div className="text-lg font-bold mt-1">{formatCurrency(netProfit)}</div>
        </div>
        <div className="p-3 border border-zinc-300 rounded bg-zinc-50">
          <div className="text-[10px] text-zinc-500 uppercase font-semibold">Рентабельность</div>
          <div className="text-lg font-bold text-black mt-1">{margin}%</div>
        </div>
      </div>

      {/* Category Summaries */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        {/* Income by category */}
        <div className="border border-zinc-200 rounded p-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-black border-b border-zinc-200 pb-2 mb-2">
            Структура доходов
          </h3>
          <table className="w-full text-xs">
            <tbody>
              {sortedIncomeCats.map(([cat, amount]) => (
                <tr key={cat} className="border-b border-zinc-100">
                  <td className="py-1 text-zinc-700">{cat}</td>
                  <td className="py-1 text-right font-medium text-black">
                    {formatCurrency(amount)}
                  </td>
                  <td className="py-1 text-right text-zinc-400 pl-2 text-[10px] w-12">
                    {totalIncome > 0 ? `${((amount / totalIncome) * 100).toFixed(0)}%` : "0%"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Expenses by category */}
        <div className="border border-zinc-200 rounded p-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-black border-b border-zinc-200 pb-2 mb-2">
            Структура расходов
          </h3>
          <table className="w-full text-xs">
            <tbody>
              {sortedExpenseCats.map(([cat, amount]) => (
                <tr key={cat} className="border-b border-zinc-100">
                  <td className="py-1 text-zinc-700">{cat}</td>
                  <td className="py-1 text-right font-medium text-zinc-900">
                    {formatCurrency(amount)}
                  </td>
                  <td className="py-1 text-right text-zinc-400 pl-2 text-[10px] w-12">
                    {totalExpense > 0 ? `${((amount / totalExpense) * 100).toFixed(0)}%` : "0%"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Operations Table */}
      <div className="border border-zinc-200 rounded p-3 mb-6">
        <h3 className="text-xs font-bold uppercase tracking-wider text-black border-b border-zinc-200 pb-2 mb-2">
          Реестр последних операций ({Math.min(transactions.length, 15)} из {transactions.length})
        </h3>
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-zinc-300 text-[10px] text-zinc-500 text-left uppercase">
              <th className="pb-1">Дата</th>
              <th className="pb-1">Тип</th>
              <th className="pb-1">Категория</th>
              <th className="pb-1">Объект / Номер</th>
              <th className="pb-1 text-right">Сумма</th>
            </tr>
          </thead>
          <tbody>
            {transactions.slice(0, 15).map((t) => (
              <tr key={t.id} className="border-b border-zinc-100">
                <td className="py-1 text-zinc-600">{formatDateRu(t.date)}</td>
                <td className="py-1">
                  <span
                    className={`inline-block px-1.5 py-0.5 text-[9px] rounded font-medium ${
                      t.type === "income"
                        ? "bg-zinc-900 text-white"
                        : "bg-zinc-200 text-zinc-800"
                    }`}
                  >
                    {t.type === "income" ? "Доход" : "Расход"}
                  </span>
                </td>
                <td className="py-1 font-medium text-zinc-900">{t.category}</td>
                <td className="py-1 text-zinc-600">{t.room || "Общий"}</td>
                <td className="py-1 text-right font-semibold text-black">
                  {t.type === "income" ? "+" : "-"}
                  {formatCurrency(Number(t.amount))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Signature & Footer */}
      <div className="pt-6 border-t border-zinc-200 flex justify-between text-xs text-zinc-500 mt-auto">
        <div>
          Руководитель: _____________________ ({settings.ownerName})
        </div>
        <div>
          М.П. | Электронная выгрузка из iOS GuestHouse Accounting
        </div>
      </div>
    </div>
  );
};
