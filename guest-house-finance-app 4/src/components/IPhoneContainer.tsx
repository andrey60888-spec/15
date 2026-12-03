"use client";

import React, { useState, useEffect } from "react";
import {
  Wifi,
  BatteryMedium,
  Smartphone,
  Maximize2,
  Moon,
  Sun,
  QrCode,
  Share2,
} from "lucide-react";
import { ShareModal } from "./ShareModal";

interface IPhoneContainerProps {
  children: React.ReactNode;
  isDark: boolean;
  onToggleDark: () => void;
}

export const IPhoneContainer: React.FC<IPhoneContainerProps> = ({
  children,
  isDark,
  onToggleDark,
}) => {
  const [useFrame, setUseFrame] = useState(true);
  const [currentTime, setCurrentTime] = useState("9:41");
  const [isShareOpen, setIsShareOpen] = useState(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, "0");
      const minutes = String(now.getMinutes()).padStart(2, "0");
      setCurrentTime(`${hours}:${minutes}`);
    };
    updateTime();
    const timer = setInterval(updateTime, 30000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div
      className={`min-h-screen ${
        isDark ? "dark bg-zinc-950" : "bg-zinc-200"
      } flex flex-col items-center justify-center p-0 sm:p-4 transition-colors font-sans antialiased selection:bg-zinc-800 selection:text-white`}
    >
      {/* Top Controls Bar for Desktop Review */}
      <div className="w-full max-w-md hidden sm:flex items-center justify-between mb-3 px-2 text-xs text-zinc-600 dark:text-zinc-400">
        <button
          onClick={() => setIsShareOpen(true)}
          className="flex items-center gap-1.5 font-semibold text-black dark:text-white bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 rounded-xl shadow-xs hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all active:scale-95"
          title="Открыть QR-код и ссылку для iPhone"
        >
          <QrCode className="w-4 h-4" />
          <span>Ссылка для iPhone (QR-код)</span>
        </button>

        <div className="flex items-center gap-2">
          {/* Theme Toggle */}
          <button
            onClick={onToggleDark}
            className="p-1.5 rounded-lg bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 hover:opacity-80 transition-opacity"
            title="Переключить тему (Светлая / Темная)"
          >
            {isDark ? (
              <Sun className="w-3.5 h-3.5 text-zinc-200" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-zinc-800" />
            )}
          </button>

          {/* Toggle iPhone Frame vs Full Screen */}
          <button
            onClick={() => setUseFrame(!useFrame)}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 text-[11px] font-medium hover:opacity-80 transition-opacity"
          >
            <Maximize2 className="w-3 h-3" />
            <span>{useFrame ? "На весь экран" : "Рамка iPhone"}</span>
          </button>
        </div>
      </div>

      {/* Main Container / iPhone Mockup */}
      <div
        className={`w-full transition-all duration-300 ${
          useFrame
            ? "max-w-[420px] h-[92vh] max-h-[890px] rounded-[50px] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.5)] border-[10px] border-zinc-900 dark:border-zinc-800 overflow-hidden relative flex flex-col bg-white dark:bg-black ring-1 ring-zinc-700/50"
            : "max-w-2xl min-h-screen bg-white dark:bg-black flex flex-col relative"
        }`}
      >
        {/* iOS Dynamic Island & Status Bar */}
        <div className="sticky top-0 z-40 bg-white/95 dark:bg-black/95 backdrop-blur-md pt-2 px-6 pb-2 flex items-center justify-between text-xs font-semibold text-black dark:text-white select-none">
          {/* Time */}
          <span className="w-12 tracking-tight text-center font-bold text-[13px]">
            {currentTime}
          </span>

          {/* Dynamic Island pill */}
          {useFrame && (
            <div
              onClick={() => setIsShareOpen(true)}
              className="cursor-pointer group w-28 h-6 bg-black rounded-full flex items-center justify-between px-2.5 mx-auto border border-zinc-800 shadow-inner"
              title="Нажмите, чтобы получить ссылку на телефон"
            >
              <div className="w-2.5 h-2.5 rounded-full bg-zinc-900 border border-zinc-800 group-hover:bg-zinc-700" />
              <span className="text-[9px] text-zinc-400 group-hover:text-white font-mono">iPhone</span>
              <div className="w-2 h-2 rounded-full bg-zinc-950" />
            </div>
          )}

          {/* iOS Indicators (Cellular, Wifi, Battery) */}
          <div className="flex items-center gap-1.5 w-12 justify-end">
            <span className="text-[10px] tracking-tighter font-bold">5G</span>
            <Wifi className="w-3.5 h-3.5" />
            <BatteryMedium className="w-4 h-4" />
          </div>
        </div>

        {/* Scrollable Screen Content */}
        <div className="flex-1 overflow-y-auto px-4 pt-2 pb-6 scrollbar-none">
          {children}
        </div>

        {/* Home Indicator Bar */}
        <div className="w-full flex justify-center py-2 pointer-events-none sticky bottom-0 bg-transparent">
          <div className="w-32 h-1 bg-black/40 dark:bg-white/40 rounded-full" />
        </div>
      </div>

      {/* Share / QR Code Modal */}
      <ShareModal isOpen={isShareOpen} onClose={() => setIsShareOpen(false)} />
    </div>
  );
};
