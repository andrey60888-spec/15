"use client";

import React, { useState, useEffect } from "react";
import {
  QrCode,
  Copy,
  Check,
  Smartphone,
  Share2,
  PlusSquare,
  X,
  ExternalLink,
} from "lucide-react";

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({ isOpen, onClose }) => {
  const [currentUrl, setCurrentUrl] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setCurrentUrl(window.location.origin);
    }
  }, []);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(
    currentUrl || "https://example.com"
  )}&bgcolor=ffffff&color=000000&margin=1`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4">
      <div className="w-full max-w-sm bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl overflow-hidden p-5 flex flex-col space-y-4 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between pb-2 border-b border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-black text-white dark:bg-white dark:text-black flex items-center justify-center">
              <Smartphone className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-sm text-black dark:text-white">
              Открыть на iPhone
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500 hover:text-black dark:hover:text-white flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* QR Code Section */}
        <div className="flex flex-col items-center justify-center p-4 bg-zinc-50 dark:bg-zinc-950 rounded-2xl border border-zinc-100 dark:border-zinc-800 text-center">
          <p className="text-xs text-zinc-600 dark:text-zinc-400 font-medium mb-3">
            Наведите камеру iPhone на этот QR-код:
          </p>

          <div className="p-3 bg-white rounded-2xl shadow-sm border border-zinc-200">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qrApiUrl}
              alt="QR-код для открытия на телефоне"
              width={180}
              height={180}
              className="rounded-lg"
            />
          </div>

          <p className="text-[11px] text-zinc-400 mt-2">
            Сайт сразу откроется в Safari на вашем телефоне
          </p>
        </div>

        {/* Copy Link Section */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider block">
            Прямая ссылка на приложение:
          </label>
          <div className="flex items-center gap-2">
            <div className="flex-1 px-3 py-2 bg-zinc-100 dark:bg-zinc-800 rounded-xl text-xs font-mono text-zinc-700 dark:text-zinc-300 truncate border border-zinc-200 dark:border-zinc-700 select-all">
              {currentUrl || "Загрузка..."}
            </div>
            <button
              onClick={handleCopy}
              className="px-3 py-2 bg-black text-white dark:bg-white dark:text-black rounded-xl text-xs font-semibold flex items-center gap-1.5 hover:opacity-90 active:scale-95 transition-all shrink-0 shadow-xs"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-zinc-300" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? "Скопировано!" : "Копировать"}</span>
            </button>
          </div>
        </div>

        {/* 2-Step Instruction */}
        <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-100 dark:border-zinc-800 text-xs text-zinc-600 dark:text-zinc-300 space-y-1.5">
          <div className="font-semibold text-black dark:text-white flex items-center gap-1.5">
            <Share2 className="w-3.5 h-3.5" />
            Как сделать иконку на рабочем столе:
          </div>
          <p className="text-[11px] leading-relaxed">
            1. В Safari нажмите кнопку <strong>«Поделиться»</strong> (квадрат со стрелкой).
            <br />
            2. Выберите <strong>«На экран "Домой"»</strong>.
          </p>
        </div>
      </div>
    </div>
  );
};
