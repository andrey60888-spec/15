"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Mic,
  MicOff,
  X,
  Check,
  Sparkles,
  ArrowDownRight,
  ArrowUpRight,
  RefreshCw,
  Edit2,
} from "lucide-react";
import { parseVoiceInput } from "@/lib/voiceParser";
import { Transaction, VoiceParsedResult } from "@/types";
import {
  INCOME_CATEGORIES,
  EXPENSE_CATEGORIES,
  DEFAULT_ROOMS,
  PAYMENT_METHODS,
} from "@/lib/constants";
import { formatCurrency } from "@/lib/formatters";

interface VoiceInputModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (tx: Omit<Transaction, "id">) => void;
  rooms?: string[];
}

export const VoiceInputModal: React.FC<VoiceInputModalProps> = ({
  isOpen,
  onClose,
  onSave,
  rooms = DEFAULT_ROOMS,
}) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [parsed, setParsed] = useState<VoiceParsedResult | null>(null);
  const [isSupported, setIsSupported] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string>("Нажмите на микрофон и говорите");
  const [isEditing, setIsEditing] = useState(false);

  // Manual editable fields
  const [editType, setEditType] = useState<"income" | "expense">("income");
  const [editAmount, setEditAmount] = useState<string>("");
  const [editCategory, setEditCategory] = useState<string>("");
  const [editRoom, setEditRoom] = useState<string>("");
  const [editPaymentMethod, setEditPaymentMethod] = useState<"cash" | "transfer" | "card" | "account">("cash");
  const [editDate, setEditDate] = useState<string>("");
  const [editNote, setEditNote] = useState<string>("");

  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Check speech recognition support
    if (typeof window !== "undefined") {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

      if (!SpeechRecognition) {
        setIsSupported(false);
        setStatusMessage("Голосовой ввод не поддерживается в этом браузере. Вы можете ввести текст вручную.");
      }
    }
  }, []);

  const startListening = () => {
    if (typeof window === "undefined") return;
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setIsSupported(false);
      return;
    }

    try {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }

      const recognition = new SpeechRecognition();
      recognition.lang = "ru-RU";
      recognition.continuous = false;
      recognition.interimResults = true;

      recognition.onstart = () => {
        setIsListening(true);
        setStatusMessage("Слушаю вас... Говорите фразу");
        setTranscript("");
        setInterimTranscript("");
        setParsed(null);
      };

      recognition.onresult = (event: any) => {
        let currentInterim = "";
        let finalTrans = "";

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTrans += event.results[i][0].transcript;
          } else {
            currentInterim += event.results[i][0].transcript;
          }
        }

        if (currentInterim) {
          setInterimTranscript(currentInterim);
        }

        if (finalTrans) {
          const fullText = (transcript + " " + finalTrans).trim();
          setTranscript(fullText);
          handleProcessText(fullText);
        }
      };

      recognition.onerror = (event: any) => {
        console.warn("Speech recognition error:", event.error);
        setIsListening(false);
        if (event.error === "not-allowed") {
          setStatusMessage("Доступ к микрофону отклонен. Разрешите доступ в настройках.");
        } else {
          setStatusMessage("Речь не распознана. Попробуйте еще раз.");
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error("Failed to start speech recognition:", err);
      setIsListening(false);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  const handleProcessText = (text: string) => {
    if (!text.trim()) return;
    const result = parseVoiceInput(text);
    setParsed(result);

    // Sync to edit state
    setEditType(result.type);
    setEditAmount(result.amount ? String(result.amount) : "");
    setEditCategory(result.category);
    setEditRoom(result.room);
    setEditPaymentMethod(result.paymentMethod);
    setEditDate(result.date);
    setEditNote(result.note);
    setStatusMessage("Фраза распознана! Проверьте данные и сохраните.");
  };

  const handleSave = () => {
    const finalAmount = parseFloat(editAmount);
    if (isNaN(finalAmount) || finalAmount <= 0) {
      alert("Пожалуйста, укажите корректную сумму");
      return;
    }

    onSave({
      type: editType,
      amount: finalAmount,
      category: editCategory || (editType === "income" ? "Проживание (аренда)" : "Прочие расходы"),
      room: editRoom || "Общий / Вне номеров",
      paymentMethod: editPaymentMethod,
      date: editDate || new Date().toISOString().split("T")[0],
      note: editNote || transcript,
    });

    handleClose();
  };

  const handleClose = () => {
    stopListening();
    setTranscript("");
    setInterimTranscript("");
    setParsed(null);
    setIsEditing(false);
    onClose();
  };

  const samplePhrases = [
    "Доход проживание люкс 18000 перевод",
    "Оплата бани 4500 наличными",
    "Расход коммуналка за свет 6400 перевод",
    "Расход закупка продуктов 3200 карта",
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4">
      <div className="w-full max-w-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col animate-in fade-in slide-in-from-bottom duration-200">
        {/* iOS Handle bar */}
        <div className="w-full flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 bg-zinc-300 dark:bg-zinc-700 rounded-full" />
        </div>

        {/* Modal Header */}
        <div className="px-5 py-3 flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-black text-white dark:bg-white dark:text-black flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
            <h2 className="font-semibold text-base text-black dark:text-white">
              Голосовой ассистент
            </h2>
          </div>
          <button
            onClick={handleClose}
            className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 flex items-center justify-center hover:bg-zinc-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content area */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {/* Main Voice Mic Action */}
          <div className="flex flex-col items-center justify-center py-4 bg-zinc-50 dark:bg-zinc-950 rounded-2xl border border-zinc-100 dark:border-zinc-800">
            <div className="relative">
              {isListening && (
                <>
                  <div className="absolute inset-0 rounded-full bg-zinc-400 dark:bg-zinc-600 animate-ping opacity-40 scale-125" />
                  <div className="absolute inset-0 rounded-full bg-zinc-500 dark:bg-zinc-400 animate-pulse opacity-20 scale-150" />
                </>
              )}
              <button
                onClick={isListening ? stopListening : startListening}
                className={`relative w-20 h-20 rounded-full flex items-center justify-center transition-all shadow-md active:scale-95 ${
                  isListening
                    ? "bg-black text-white dark:bg-white dark:text-black ring-4 ring-zinc-300 dark:ring-zinc-700"
                    : "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black hover:opacity-90"
                }`}
              >
                {isListening ? (
                  <MicOff className="w-8 h-8 animate-pulse" />
                ) : (
                  <Mic className="w-8 h-8" />
                )}
              </button>
            </div>

            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-4 font-medium text-center px-4">
              {isListening ? "Идет запись... Говорите операцию" : statusMessage}
            </p>

            {/* Display Spoken Text */}
            {(transcript || interimTranscript) && (
              <div className="mt-3 mx-4 p-3 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-900 dark:text-zinc-100 text-center w-5/6 shadow-xs">
                <span className="font-medium text-black dark:text-white">« </span>
                {transcript || interimTranscript}
                <span className="font-medium text-black dark:text-white"> »</span>
              </div>
            )}
          </div>

          {/* Quick Examples to test */}
          {!parsed && (
            <div>
              <p className="text-[11px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mb-2">
                Или нажмите на готовый пример:
              </p>
              <div className="space-y-1.5">
                {samplePhrases.map((phrase, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setTranscript(phrase);
                      handleProcessText(phrase);
                    }}
                    className="w-full text-left px-3 py-2 text-xs bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 rounded-xl transition-colors flex items-center justify-between group"
                  >
                    <span>«{phrase}»</span>
                    <Sparkles className="w-3.5 h-3.5 opacity-40 group-hover:opacity-100" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Parsed Result Card */}
          {parsed && (
            <div className="bg-white dark:bg-zinc-900 border-2 border-black dark:border-white rounded-2xl p-4 shadow-sm space-y-3">
              <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                  Распознанные данные
                </span>
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className="text-xs text-zinc-600 dark:text-zinc-300 flex items-center gap-1 hover:underline"
                >
                  <Edit2 className="w-3 h-3" />
                  {isEditing ? "Свернуть" : "Править"}
                </button>
              </div>

              {/* Type & Amount Display */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div
                    className={`p-2 rounded-xl text-white ${
                      editType === "income" ? "bg-black dark:bg-white dark:text-black" : "bg-zinc-700"
                    }`}
                  >
                    {editType === "income" ? (
                      <ArrowDownRight className="w-5 h-5" />
                    ) : (
                      <ArrowUpRight className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <div className="text-xs text-zinc-500">
                      {editType === "income" ? "Доход гостевого дома" : "Расход"}
                    </div>
                    <div className="text-xl font-bold text-black dark:text-white">
                      {editAmount ? formatCurrency(parseFloat(editAmount)) : "— ₽"}
                    </div>
                  </div>
                </div>

                {/* Segmented Type Toggle */}
                <div className="flex bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl text-xs">
                  <button
                    onClick={() => {
                      setEditType("income");
                      if (!INCOME_CATEGORIES.includes(editCategory)) {
                        setEditCategory("Проживание (аренда)");
                      }
                    }}
                    className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                      editType === "income"
                        ? "bg-black text-white dark:bg-white dark:text-black"
                        : "text-zinc-500"
                    }`}
                  >
                    Доход
                  </button>
                  <button
                    onClick={() => {
                      setEditType("expense");
                      if (!EXPENSE_CATEGORIES.includes(editCategory)) {
                        setEditCategory("Прочие расходы");
                      }
                    }}
                    className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                      editType === "expense"
                        ? "bg-black text-white dark:bg-white dark:text-black"
                        : "text-zinc-500"
                    }`}
                  >
                    Расход
                  </button>
                </div>
              </div>

              {/* Editable or Review Fields */}
              <div className="space-y-2 pt-2 text-xs">
                {/* Amount input */}
                <div>
                  <label className="text-[11px] text-zinc-500 block mb-1">Сумма (₽):</label>
                  <input
                    type="number"
                    value={editAmount}
                    onChange={(e) => setEditAmount(e.target.value)}
                    placeholder="Введите сумму"
                    className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-sm font-semibold text-black dark:text-white"
                  />
                </div>

                {/* Category select */}
                <div>
                  <label className="text-[11px] text-zinc-500 block mb-1">Категория:</label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-black dark:text-white"
                  >
                    {(editType === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Room select */}
                <div>
                  <label className="text-[11px] text-zinc-500 block mb-1">Номер / Локация:</label>
                  <select
                    value={editRoom}
                    onChange={(e) => setEditRoom(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-black dark:text-white"
                  >
                    {rooms.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Payment Method */}
                <div>
                  <label className="text-[11px] text-zinc-500 block mb-1">Способ оплаты:</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {PAYMENT_METHODS.map((pm) => (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setEditPaymentMethod(pm.id)}
                        className={`py-1.5 px-2 rounded-lg text-xs font-medium border text-center transition-all ${
                          editPaymentMethod === pm.id
                            ? "bg-black text-white dark:bg-white dark:text-black border-transparent"
                            : "bg-zinc-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700"
                        }`}
                      >
                        {pm.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Note */}
                <div>
                  <label className="text-[11px] text-zinc-500 block mb-1">Примечание:</label>
                  <input
                    type="text"
                    value={editNote}
                    onChange={(e) => setEditNote(e.target.value)}
                    placeholder="Примечание к записи..."
                    className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs text-black dark:text-white"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 flex gap-2">
                <button
                  onClick={() => {
                    setParsed(null);
                    setTranscript("");
                  }}
                  className="flex-1 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Заново
                </button>
                <button
                  onClick={handleSave}
                  className="flex-2 py-2.5 rounded-xl bg-black text-white dark:bg-white dark:text-black text-xs font-semibold hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <Check className="w-4 h-4" />
                  Сохранить на телефон
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
