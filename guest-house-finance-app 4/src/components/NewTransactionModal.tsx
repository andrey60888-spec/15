"use client";

import React, { useState, useEffect } from "react";
import { X, Check, ArrowDownRight, ArrowUpRight, Calendar, DollarSign, Tag, Home, CreditCard } from "lucide-react";
import { Transaction, TransactionType, PaymentMethod } from "@/types";
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES, DEFAULT_ROOMS, PAYMENT_METHODS } from "@/lib/constants";

interface NewTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (tx: Omit<Transaction, "id">, editId?: string) => void;
  editTransaction?: Transaction | null;
  rooms?: string[];
}

export const NewTransactionModal: React.FC<NewTransactionModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editTransaction = null,
  rooms = DEFAULT_ROOMS,
}) => {
  const [type, setType] = useState<TransactionType>("income");
  const [amount, setAmount] = useState<string>("");
  const [category, setCategory] = useState<string>(INCOME_CATEGORIES[0]);
  const [room, setRoom] = useState<string>(rooms[0] || "Общий / Вне номеров");
  const [date, setDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("transfer");
  const [note, setNote] = useState<string>("");

  useEffect(() => {
    if (editTransaction) {
      setType(editTransaction.type);
      setAmount(String(editTransaction.amount));
      setCategory(editTransaction.category);
      setRoom(editTransaction.room || rooms[0]);
      setDate(editTransaction.date);
      setPaymentMethod(editTransaction.paymentMethod);
      setNote(editTransaction.note || "");
    } else {
      setType("income");
      setAmount("");
      setCategory(INCOME_CATEGORIES[0]);
      setRoom(rooms[0] || "Общий / Вне номеров");
      setDate(new Date().toISOString().split("T")[0]);
      setPaymentMethod("transfer");
      setNote("");
    }
  }, [editTransaction, isOpen, rooms]);

  if (!isOpen) return null;

  const handleTypeChange = (newType: TransactionType) => {
    setType(newType);
    if (newType === "income") {
      setCategory(INCOME_CATEGORIES[0]);
    } else {
      setCategory(EXPENSE_CATEGORIES[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(amount);
    if (isNaN(num) || num <= 0) {
      alert("Укажите сумму операции");
      return;
    }

    onSave(
      {
        type,
        amount: num,
        category,
        room,
        date,
        paymentMethod,
        note: note.trim(),
      },
      editTransaction ? editTransaction.id : undefined
    );
    onClose();
  };

  const categories = type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4">
      <div className="w-full max-w-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col animate-in fade-in slide-in-from-bottom duration-200">
        {/* iOS Handle */}
        <div className="w-full flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 bg-zinc-300 dark:bg-zinc-700 rounded-full" />
        </div>

        {/* Modal Header */}
        <div className="px-5 py-3 flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800">
          <h2 className="font-semibold text-base text-black dark:text-white">
            {editTransaction ? "Редактировать запись" : "Новая операция"}
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 flex items-center justify-center hover:bg-zinc-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto flex-1 text-sm">
          {/* Segmented Control Type */}
          <div className="flex p-1 bg-zinc-100 dark:bg-zinc-800 rounded-2xl">
            <button
              type="button"
              onClick={() => handleTypeChange("income")}
              className={`flex-1 py-2.5 rounded-xl font-semibold flex items-center justify-center gap-1.5 transition-all ${
                type === "income"
                  ? "bg-white text-black shadow-xs dark:bg-zinc-900 dark:text-white"
                  : "text-zinc-500 hover:text-black dark:hover:text-white"
              }`}
            >
              <ArrowDownRight className="w-4 h-4" />
              Доход гостевого дома
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange("expense")}
              className={`flex-1 py-2.5 rounded-xl font-semibold flex items-center justify-center gap-1.5 transition-all ${
                type === "expense"
                  ? "bg-white text-black shadow-xs dark:bg-zinc-900 dark:text-white"
                  : "text-zinc-500 hover:text-black dark:hover:text-white"
              }`}
            >
              <ArrowUpRight className="w-4 h-4" />
              Расход
            </button>
          </div>

          {/* Amount Input */}
          <div>
            <label className="text-xs font-semibold text-zinc-500 block mb-1">
              Сумма операции (₽)*
            </label>
            <div className="relative">
              <input
                type="number"
                step="any"
                required
                autoFocus
                placeholder="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full text-2xl font-bold px-4 py-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-2xl text-black dark:text-white focus:outline-hidden focus:ring-2 focus:ring-black dark:focus:ring-white pr-12"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xl font-bold text-zinc-400">
                ₽
              </span>
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="text-xs font-semibold text-zinc-500 block mb-1">
              Категория операции*
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-black dark:text-white font-medium focus:outline-hidden"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Room / Location */}
          <div>
            <label className="text-xs font-semibold text-zinc-500 block mb-1">
              Номерной фонд / Объект
            </label>
            <select
              value={room}
              onChange={(e) => setRoom(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-black dark:text-white font-medium focus:outline-hidden"
            >
              {rooms.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          {/* Date & Payment Method */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-zinc-500 block mb-1">
                Дата*
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-black dark:text-white text-xs font-medium focus:outline-hidden"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-500 block mb-1">
                Способ оплаты
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-black dark:text-white text-xs font-medium focus:outline-hidden"
              >
                {PAYMENT_METHODS.map((pm) => (
                  <option key={pm.id} value={pm.id}>
                    {pm.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Note */}
          <div>
            <label className="text-xs font-semibold text-zinc-500 block mb-1">
              Примечание (гость, комментарий, чек)
            </label>
            <input
              type="text"
              placeholder="Например: Семья Ивановых, 3 суток"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-black dark:text-white text-xs focus:outline-hidden"
            />
          </div>

          {/* Submit */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3 bg-black text-white dark:bg-white dark:text-black rounded-2xl font-semibold flex items-center justify-center gap-2 hover:opacity-90 active:scale-98 transition-all shadow-md"
            >
              <Check className="w-4 h-4" />
              {editTransaction ? "Сохранить изменения" : "Добавить в учет"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
