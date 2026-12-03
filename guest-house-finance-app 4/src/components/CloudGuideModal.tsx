"use client";

import React, { useState } from "react";
import {
  Cloud,
  Server,
  Database,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  X,
  Zap,
} from "lucide-react";

interface CloudGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CloudGuideModal: React.FC<CloudGuideModalProps> = ({ isOpen, onClose }) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activeAccordion, setActiveAccordion] = useState<string>("cloudflare");

  if (!isOpen) return null;

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const toggleAccordion = (id: string) => {
    setActiveAccordion(activeAccordion === id ? "" : id);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto">
      <div className="w-full max-w-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl flex flex-col max-h-[92vh] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-5 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between shrink-0 bg-zinc-50 dark:bg-zinc-950">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-sm sm:text-base text-black dark:text-white">
                Исправленная сборка для Cloudflare Pages
              </h2>
              <p className="text-[11px] text-zinc-500">
                Готовый скрипт и точные настройки в панели Cloudflare
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 flex items-center justify-center hover:opacity-80"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto space-y-4 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
          {/* Main Cloudflare Settings Card */}
          <div className="border-2 border-black dark:border-white rounded-2xl overflow-hidden shadow-xs">
            <button
              onClick={() => toggleAccordion("cloudflare")}
              className="w-full p-4 text-left flex items-center justify-between font-bold text-black dark:text-white bg-zinc-100 dark:bg-zinc-800 transition-colors"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-black dark:text-white" />
                <span>Что указать в панели Cloudflare Pages (По шагам)</span>
              </div>
              {activeAccordion === "cloudflare" ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {activeAccordion === "cloudflare" && (
              <div className="p-4 space-y-3.5 bg-white dark:bg-zinc-900 text-[11px]">
                <p>
                  1. В панели Cloudflare перейдите в <strong>Workers & Pages</strong> $\rightarrow$ <strong>Create application</strong> $\rightarrow$ вкладка <strong>Pages</strong> $\rightarrow$ <strong>Connect to Git</strong> $\rightarrow$ выберите ваш репозиторий.
                  <br />
                  2. В блоке <strong>Build configuration</strong> укажите в точности эти 3 поля:
                </p>

                {/* Table of settings */}
                <div className="rounded-xl border border-zinc-200 dark:border-zinc-700 overflow-hidden text-xs">
                  <div className="p-2.5 bg-zinc-50 dark:bg-zinc-800 font-semibold border-b border-zinc-200 dark:border-zinc-700 flex justify-between">
                    <span>Поле в Cloudflare</span>
                    <span>Значение (скопируйте)</span>
                  </div>

                  <div className="p-2.5 border-b border-zinc-100 dark:border-zinc-800 flex justify-between items-center">
                    <span className="font-medium text-zinc-600 dark:text-zinc-400">Framework preset:</span>
                    <span className="font-mono bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded font-bold">None</span>
                  </div>

                  <div className="p-2.5 border-b border-zinc-100 dark:border-zinc-800 flex justify-between items-center">
                    <span className="font-medium text-zinc-600 dark:text-zinc-400">Build command:</span>
                    <div className="flex items-center gap-1.5 font-mono bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded font-bold">
                      <span>node scripts/cloudflare-build.js</span>
                      <button
                        onClick={() => copyToClipboard("node scripts/cloudflare-build.js", "cmd1")}
                        className="p-1 hover:text-black dark:hover:text-white"
                        title="Скопировать"
                      >
                        {copiedKey === "cmd1" ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      </button>
                    </div>
                  </div>

                  <div className="p-2.5 border-b border-zinc-100 dark:border-zinc-800 flex justify-between items-center">
                    <span className="font-medium text-zinc-600 dark:text-zinc-400">Build output directory:</span>
                    <div className="flex items-center gap-1.5 font-mono bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded font-bold">
                      <span>out</span>
                      <button
                        onClick={() => copyToClipboard("out", "out")}
                        className="p-1 hover:text-black dark:hover:text-white"
                        title="Скопировать"
                      >
                        {copiedKey === "out" ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      </button>
                    </div>
                  </div>

                  <div className="p-2.5 flex justify-between items-center">
                    <span className="font-medium text-zinc-600 dark:text-zinc-400">Environment variable:</span>
                    <div className="font-mono bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded font-bold">
                      NODE_VERSION = 20
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700">
                  <span className="font-bold block text-black dark:text-white mb-1">
                    Что было исправлено в коде для Cloudflare:
                  </span>
                  1. <strong>Скрипт <code>scripts/cloudflare-build.js</code>:</strong> автоматически компилирует Next.js в быстрый статический бандл для <code>out/</code>, предотвращая ошибки Node.js сокетов.
                  <br />
                  2. <strong>Ленивая инициализация базы:</strong> при сборке больше не требуется обязательный <code>DATABASE_URL</code>, сборка проходит успешно на любых серверах.
                  <br />
                  3. <strong>Cloudflare Functions:</strong> в проект добавлена папка <code>functions/</code>, которая работает нативно в сети Cloudflare без сторонних серверов.
                </div>
              </div>
            )}
          </div>

          {/* Section: Cloud Storage for protection against data loss */}
          <div className="border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden">
            <button
              onClick={() => toggleAccordion("backup")}
              className="w-full p-4 text-left flex items-center justify-between font-bold text-black dark:text-white bg-zinc-50 dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
            >
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-black dark:text-white" />
                <span>Как защитить данные от потери (2 способа)</span>
              </div>
              {activeAccordion === "backup" ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {activeAccordion === "backup" && (
              <div className="p-4 space-y-3 bg-white dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800 text-[11px]">
                <p>
                  <strong>Способ 1. Файл «Бэкап JSON» (Самый удобный):</strong>
                  <br />
                  Во вкладке «Выгрузка» нажмите <strong>«Бэкап JSON»</strong>. Файл базы со всеми вашими записями скачивается на телефон. Вы можете сохранить его в Заметки, iCloud Drive или отправить себе в Telegram в «Избранное». При покупке нового телефона нажмите <strong>«Импорт JSON»</strong> — все записи восстановятся за мгновение.
                </p>

                <p>
                  <strong>Способ 2. Облачная база Neon.tech (Бесплатный PostgreSQL):</strong>
                  <br />
                  1. Создайте проект на <a href="https://neon.tech" target="_blank" rel="noreferrer" className="underline font-bold text-black dark:text-white">Neon.tech</a> (бесплатно).
                  <br />
                  2. Скопируйте строку подключения <code>Connection string</code>.
                  <br />
                  3. В Cloudflare Pages $\rightarrow$ Settings $\rightarrow$ Environment variables добавьте <code>DATABASE_URL</code>.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 flex items-center justify-between">
          <span className="text-[11px] text-zinc-500">
            Build command: node scripts/cloudflare-build.js | Output: out
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-black text-white dark:bg-white dark:text-black rounded-xl text-xs font-semibold hover:opacity-90 active:scale-95 transition-all"
          >
            Закрыть
          </button>
        </div>
      </div>
    </div>
  );
};
