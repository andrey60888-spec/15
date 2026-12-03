"use client";

import React from "react";
import {
  LayoutDashboard,
  Receipt,
  Mic,
  BarChart3,
  FileDown,
} from "lucide-react";

export type TabKey = "home" | "transactions" | "voice" | "reports" | "export";

interface TabBarProps {
  activeTab: TabKey;
  onTabChange: (tab: TabKey) => void;
  onOpenVoice: () => void;
}

export const TabBar: React.FC<TabBarProps> = ({
  activeTab,
  onTabChange,
  onOpenVoice,
}) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/90 dark:bg-black/90 backdrop-blur-md border-t border-zinc-200 dark:border-zinc-800 transition-colors">
      <div className="max-w-md mx-auto px-4 h-16 flex items-center justify-between pb-safe">
        {/* Home */}
        <button
          onClick={() => onTabChange("home")}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-transform active:scale-95 ${
            activeTab === "home"
              ? "text-black dark:text-white font-semibold"
              : "text-zinc-400 dark:text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
          }`}
        >
          <LayoutDashboard className="w-5 h-5 stroke-[2]" />
          <span className="text-[10px] mt-1 tracking-tight">Обзор</span>
        </button>

        {/* Transactions */}
        <button
          onClick={() => onTabChange("transactions")}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-transform active:scale-95 ${
            activeTab === "transactions"
              ? "text-black dark:text-white font-semibold"
              : "text-zinc-400 dark:text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
          }`}
        >
          <Receipt className="w-5 h-5 stroke-[2]" />
          <span className="text-[10px] mt-1 tracking-tight">Операции</span>
        </button>

        {/* Voice Trigger (Center prominent button) */}
        <div className="flex-1 flex justify-center -mt-5">
          <button
            onClick={onOpenVoice}
            className="w-13 h-13 rounded-full bg-black text-white dark:bg-white dark:text-black flex items-center justify-center shadow-lg hover:shadow-xl active:scale-90 transition-all border-4 border-white dark:border-zinc-950"
            title="Голосовой ввод"
          >
            <Mic className="w-6 h-6 animate-pulse" />
          </button>
        </div>

        {/* Reports */}
        <button
          onClick={() => onTabChange("reports")}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-transform active:scale-95 ${
            activeTab === "reports"
              ? "text-black dark:text-white font-semibold"
              : "text-zinc-400 dark:text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
          }`}
        >
          <BarChart3 className="w-5 h-5 stroke-[2]" />
          <span className="text-[10px] mt-1 tracking-tight">Отчеты</span>
        </button>

        {/* Export / Settings */}
        <button
          onClick={() => onTabChange("export")}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-transform active:scale-95 ${
            activeTab === "export"
              ? "text-black dark:text-white font-semibold"
              : "text-zinc-400 dark:text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
          }`}
        >
          <FileDown className="w-5 h-5 stroke-[2]" />
          <span className="text-[10px] mt-1 tracking-tight">Выгрузка</span>
        </button>
      </div>
    </div>
  );
};
