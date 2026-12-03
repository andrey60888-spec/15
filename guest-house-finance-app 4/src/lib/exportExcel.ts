import * as XLSX from "xlsx";
import { Transaction, GuestHouseSettings } from "@/types";

export function exportTransactionsToExcel(
  transactions: Transaction[],
  settings: GuestHouseSettings,
  periodTitle = "За все время"
) {
  // Sort descending by date
  const sorted = [...transactions].sort((a, b) => b.date.localeCompare(a.date));

  const totalIncome = sorted
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + Number(t.amount), 0);
  const totalExpense = sorted
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + Number(t.amount), 0);
  const netProfit = totalIncome - totalExpense;
  const margin = totalIncome > 0 ? ((netProfit / totalIncome) * 100).toFixed(1) : "0";

  // 1. Sheet: Сводка
  const summaryRows = [
    ["ФИНАНСОВЫЙ ОТЧЕТ ГОСТЕВОГО ДОМА"],
    ["Объект:", settings.name],
    ["Адрес:", settings.address || "-"],
    ["Период отчета:", periodTitle],
    ["Дата формирования:", new Date().toLocaleDateString("ru-RU")],
    [],
    ["ОСНОВНЫЕ ФИНАНСОВЫЕ ПОКАЗАТЕЛИ", "СУММА (РУБ.)"],
    ["Общий доход (выручка):", totalIncome],
    ["Общие расходы:", totalExpense],
    ["Чистая прибыль:", netProfit],
    ["Рентабельность:", `${margin}%`],
    ["Всего операций:", sorted.length],
    [],
    ["Выгружено из приложения учета гостевого дома (iOS)"],
  ];
  const summaryWs = XLSX.utils.aoa_to_sheet(summaryRows);
  summaryWs["!cols"] = [{ wch: 35 }, { wch: 25 }];

  // 2. Sheet: Все операции
  const methodMap: Record<string, string> = {
    cash: "Наличные",
    transfer: "Перевод (СБП)",
    card: "Банковская карта",
    account: "Безнал / Счет",
  };

  const opsHeader = [
    "Дата",
    "Тип операции",
    "Категория",
    "Номер / Объект",
    "Сумма (₽)",
    "Способ оплаты",
    "Примечание / Гость",
  ];

  const opsRows = sorted.map((t) => [
    t.date,
    t.type === "income" ? "Доход" : "Расход",
    t.category,
    t.room || "Общий",
    Number(t.amount),
    methodMap[t.paymentMethod] || t.paymentMethod,
    t.note || "",
  ]);

  const opsWs = XLSX.utils.aoa_to_sheet([opsHeader, ...opsRows]);
  opsWs["!cols"] = [
    { wch: 12 },
    { wch: 14 },
    { wch: 32 },
    { wch: 28 },
    { wch: 15 },
    { wch: 18 },
    { wch: 35 },
  ];

  // 3. Sheet: Доходы по категориям
  const incomeByCategory: Record<string, number> = {};
  sorted
    .filter((t) => t.type === "income")
    .forEach((t) => {
      incomeByCategory[t.category] = (incomeByCategory[t.category] || 0) + Number(t.amount);
    });

  const incomeCatRows = Object.entries(incomeByCategory)
    .sort((a, b) => b[1] - a[1])
    .map(([cat, sum]) => [
      cat,
      sum,
      totalIncome > 0 ? `${((sum / totalIncome) * 100).toFixed(1)}%` : "0%",
    ]);

  const incomeCatWs = XLSX.utils.aoa_to_sheet([
    ["Категория дохода", "Сумма (₽)", "Доля (%)"],
    ...incomeCatRows,
    ["ИТОГО ДОХОДЫ", totalIncome, "100%"],
  ]);
  incomeCatWs["!cols"] = [{ wch: 35 }, { wch: 18 }, { wch: 12 }];

  // 4. Sheet: Расходы по статьям
  const expenseByCategory: Record<string, number> = {};
  sorted
    .filter((t) => t.type === "expense")
    .forEach((t) => {
      expenseByCategory[t.category] = (expenseByCategory[t.category] || 0) + Number(t.amount);
    });

  const expenseCatRows = Object.entries(expenseByCategory)
    .sort((a, b) => b[1] - a[1])
    .map(([cat, sum]) => [
      cat,
      sum,
      totalExpense > 0 ? `${((sum / totalExpense) * 100).toFixed(1)}%` : "0%",
    ]);

  const expenseCatWs = XLSX.utils.aoa_to_sheet([
    ["Статья расхода", "Сумма (₽)", "Доля (%)"],
    ...expenseCatRows,
    ["ИТОГО РАСХОДЫ", totalExpense, "100%"],
  ]);
  expenseCatWs["!cols"] = [{ wch: 38 }, { wch: 18 }, { wch: 12 }];

  // 5. Sheet: Помесячно
  const monthlyData: Record<string, { income: number; expense: number }> = {};
  sorted.forEach((t) => {
    const ym = t.date.slice(0, 7); // YYYY-MM
    if (!monthlyData[ym]) {
      monthlyData[ym] = { income: 0, expense: 0 };
    }
    if (t.type === "income") {
      monthlyData[ym].income += Number(t.amount);
    } else {
      monthlyData[ym].expense += Number(t.amount);
    }
  });

  const monthRows = Object.entries(monthlyData)
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([ym, data]) => {
      const [y, m] = ym.split("-");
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
      const monthLabel = `${monthNames[parseInt(m, 10) - 1]} ${y}`;
      const profit = data.income - data.expense;
      const marginM = data.income > 0 ? `${((profit / data.income) * 100).toFixed(1)}%` : "0%";
      return [monthLabel, data.income, data.expense, profit, marginM];
    });

  const monthWs = XLSX.utils.aoa_to_sheet([
    ["Месяц", "Доходы (₽)", "Расходы (₽)", "Чистая прибыль (₽)", "Рентабельность"],
    ...monthRows,
  ]);
  monthWs["!cols"] = [{ wch: 20 }, { wch: 16 }, { wch: 16 }, { wch: 20 }, { wch: 16 }];

  // Build Workbook
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, summaryWs, "Сводка");
  XLSX.utils.book_append_sheet(wb, opsWs, "Операции");
  XLSX.utils.book_append_sheet(wb, incomeCatWs, "Доходы по категориям");
  XLSX.utils.book_append_sheet(wb, expenseCatWs, "Расходы по статьям");
  XLSX.utils.book_append_sheet(wb, monthWs, "По месяцам");

  const dateTag = new Date().toISOString().split("T")[0];
  XLSX.writeFile(wb, `Отчет_Гостевой_Дом_${dateTag}.xlsx`);
}
