"use client";

import React, { useState, useRef } from "react";
import {
  FileSpreadsheet,
  FileText,
  Download,
  Upload,
  RefreshCw,
  HardDrive,
  Cloud,
  CheckCircle2,
  Trash2,
  Settings,
  Building,
  Plus,
  ShieldCheck,
  Printer,
  QrCode,
  Share2,
  HelpCircle,
} from "lucide-react";
import { Transaction, GuestHouseSettings } from "@/types";
import { exportBackupJSON, resetToDemoData, saveLocalTransactions } from "@/lib/storage";
import { ShareModal } from "./ShareModal";
import { CloudGuideModal } from "./CloudGuideModal";

interface ExportSettingsProps {
  transactions: Transaction[];
  settings: GuestHouseSettings;
  onUpdateSettings: (newSettings: GuestHouseSettings) => void;
  onUpdateTransactions: (newTx: Transaction[]) => void;
  onExportExcel: (period?: string) => void;
  onExportPdf: () => void;
}

export const ExportSettingsView: React.FC<ExportSettingsProps> = ({
  transactions,
  settings,
  onUpdateSettings,
  onUpdateTransactions,
  onExportExcel,
  onExportPdf,
}) => {
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);
  const [newRoomName, setNewRoomName] = useState("");
  const [tempSettings, setTempSettings] = useState<GuestHouseSettings>(settings);
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isGuideModalOpen, setIsGuideModalOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Cloud sync handler
  const handleCloudSync = async () => {
    setIsSyncing(true);
    setSyncStatus(null);
    try {
      const res = await fetch("/api/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          localTransactions: transactions,
          mode: "merge",
        }),
      });
      const data = await res.json();
      if (data.ok) {
        setSyncStatus(`Успешно синхронизировано ${data.count} операций с облаком!`);
      } else {
        setSyncStatus(`Ошибка синхронизации: ${data.error}`);
      }
    } catch (err: any) {
      setSyncStatus(`Ошибка сети: ${err.message}`);
    } finally {
      setIsSyncing(false);
    }
  };

  // Import JSON backup
  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (Array.isArray(json.transactions)) {
          saveLocalTransactions(json.transactions);
          onUpdateTransactions(json.transactions);
          if (json.settings) {
            onUpdateSettings(json.settings);
            setTempSettings(json.settings);
          }
          alert(`Успешно восстановлено ${json.transactions.length} операций из резервной копии!`);
        } else {
          alert("Неверный формат файла резервной копии.");
        }
      } catch (err) {
        alert("Ошибка чтения JSON файла.");
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Add Room
  const handleAddRoom = () => {
    if (!newRoomName.trim()) return;
    const updated = {
      ...tempSettings,
      rooms: [...tempSettings.rooms, newRoomName.trim()],
    };
    setTempSettings(updated);
    onUpdateSettings(updated);
    setNewRoomName("");
  };

  const handleRemoveRoom = (index: number) => {
    const updatedRooms = tempSettings.rooms.filter((_, i) => i !== index);
    const updated = { ...tempSettings, rooms: updatedRooms };
    setTempSettings(updated);
    onUpdateSettings(updated);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings(tempSettings);
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 2500);
  };

  return (
    <div className="space-y-5 pb-24">
      {/* Header */}
      <div className="pt-1">
        <h1 className="text-xl font-bold tracking-tight text-black dark:text-white">
          Выгрузка и хранилище
        </h1>
        <p className="text-xs text-zinc-500">
          Экспорт файлов Excel/PDF, ссылка на телефон и облачная защита
        </p>
      </div>

      {/* QUICK ACTIONS ROW: IPHONE QR & CLOUD GUIDE */}
      <div className="grid grid-cols-2 gap-2.5">
        <div
          onClick={() => setIsShareModalOpen(true)}
          className="cursor-pointer group p-3.5 rounded-2xl bg-black text-white dark:bg-white dark:text-black shadow-md flex flex-col justify-between transition-all active:scale-98"
        >
          <div className="w-8 h-8 rounded-xl bg-zinc-800 text-white dark:bg-zinc-200 dark:text-black flex items-center justify-center font-bold mb-2">
            <QrCode className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold leading-tight">
              Ссылка на iPhone
            </div>
            <div className="text-[10px] text-zinc-300 dark:text-zinc-600 mt-0.5">
              QR-код для камеры
            </div>
          </div>
        </div>

        <div
          onClick={() => setIsGuideModalOpen(true)}
          className="cursor-pointer group p-3.5 rounded-2xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700/80 border border-zinc-200 dark:border-zinc-700 flex flex-col justify-between transition-all active:scale-98 text-black dark:text-white"
        >
          <div className="w-8 h-8 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center font-bold mb-2">
            <HelpCircle className="w-4 h-4 text-black dark:text-white" />
          </div>
          <div>
            <div className="text-xs font-bold leading-tight">
              Инструкция облака
            </div>
            <div className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5">
              Vercel, Render, Neon
            </div>
          </div>
        </div>
      </div>

      {/* 1. EXPORTS SECTION */}
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-xs space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-black dark:text-white flex items-center gap-1.5">
          <Download className="w-4 h-4" />
          Экспорт финансовых отчетов
        </h2>

        {/* Excel Button */}
        <div
          onClick={() => onExportExcel()}
          className="cursor-pointer p-3 rounded-xl bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-800 dark:hover:bg-zinc-700/80 border border-zinc-200 dark:border-zinc-700 flex items-center justify-between transition-all active:scale-98"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center font-bold">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-black dark:text-white">
                Таблица Excel (.xlsx)
              </div>
              <div className="text-[11px] text-zinc-500">
                Листы: Сводка, Реестр операций, Доходы и Расходы по статьям, Помесячно
              </div>
            </div>
          </div>
          <span className="text-xs font-semibold px-2 py-1 bg-black text-white dark:bg-white dark:text-black rounded-lg">
            Скачать
          </span>
        </div>

        {/* PDF Button */}
        <div
          onClick={onExportPdf}
          className="cursor-pointer p-3 rounded-xl bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-800 dark:hover:bg-zinc-700/80 border border-zinc-200 dark:border-zinc-700 flex items-center justify-between transition-all active:scale-98"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center font-bold">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-black dark:text-white">
                Документ PDF (.pdf)
              </div>
              <div className="text-[11px] text-zinc-500">
                Официальный отчет гостевого дома для печати и подписи
              </div>
            </div>
          </div>
          <span className="text-xs font-semibold px-2 py-1 bg-black text-white dark:bg-white dark:text-black rounded-lg">
            Создать
          </span>
        </div>
      </div>

      {/* 2. LOCAL STORAGE MANAGEMENT (Локально на телефоне) */}
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-black dark:text-white flex items-center gap-1.5">
            <HardDrive className="w-4 h-4" />
            Локальное хранилище на телефоне
          </h2>
          <span className="flex items-center gap-1 text-[10px] bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded-md text-zinc-700 dark:text-zinc-300 font-medium">
            <ShieldCheck className="w-3 h-3" />
            Offline Ready
          </span>
        </div>

        <p className="text-xs text-zinc-500 leading-relaxed">
          Все ваши доходы и расходы хранятся непосредственно в памяти телефона (IndexedDB / localStorage). Приложение работает без доступа в интернет.
        </p>

        <div className="p-3 bg-zinc-50 dark:bg-zinc-800/60 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs flex justify-between items-center">
          <div>
            <span className="text-zinc-500">Сохранено операций:</span>
            <span className="font-bold text-black dark:text-white ml-1.5">
              {transactions.length}
            </span>
          </div>
          <div className="text-zinc-400 text-[11px]">
            Обновлено: {new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })}
          </div>
        </div>

        {/* JSON Backup Export & Import */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            onClick={() => exportBackupJSON(transactions, settings)}
            className="p-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs font-medium text-black dark:text-white hover:bg-zinc-50 dark:hover:bg-zinc-700 flex items-center justify-center gap-1.5 active:scale-95 transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            Бэкап JSON
          </button>

          <label className="p-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs font-medium text-black dark:text-white hover:bg-zinc-50 dark:hover:bg-zinc-700 flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all">
            <Upload className="w-3.5 h-3.5" />
            Импорт JSON
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImportFile}
              className="hidden"
            />
          </label>
        </div>

        {/* Demo reset & Clear */}
        <div className="pt-2 flex items-center justify-between border-t border-zinc-100 dark:border-zinc-800 text-xs">
          <button
            onClick={() => {
              if (confirm("Сбросить базу данных к демонстрационным данным?")) {
                const fresh = resetToDemoData();
                onUpdateTransactions(fresh);
              }
            }}
            className="text-zinc-500 hover:text-black dark:hover:text-white flex items-center gap-1"
          >
            <RefreshCw className="w-3 h-3" />
            Сброс к демо-данным
          </button>

          <button
            onClick={() => {
              if (confirm("Вы действительно хотите удалить ВСЕ операции с телефона? Это действие необратимо!")) {
                saveLocalTransactions([]);
                onUpdateTransactions([]);
              }
            }}
            className="text-zinc-400 hover:text-black dark:hover:text-white flex items-center gap-1"
          >
            <Trash2 className="w-3 h-3" />
            Очистить все
          </button>
        </div>
      </div>

      {/* 3. CLOUD BACKUP SYNC (PostgreSQL) */}
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-black dark:text-white flex items-center gap-1.5">
            <Cloud className="w-4 h-4" />
            Облачная копия (PostgreSQL)
          </h2>
          <button
            onClick={() => setIsGuideModalOpen(true)}
            className="text-[11px] text-zinc-500 hover:text-black dark:hover:text-white underline flex items-center gap-1"
          >
            Инструкция хостинга
          </button>
        </div>
        <p className="text-xs text-zinc-500">
          Вы можете сохранить резервную копию базы данных в защищенное облако, чтобы не потерять данные при смене телефона.
        </p>

        <button
          onClick={handleCloudSync}
          disabled={isSyncing}
          className="w-full py-2.5 px-3 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-black dark:text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all active:scale-98 disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? "animate-spin" : ""}`} />
          {isSyncing ? "Синхронизация..." : "Синхронизировать с базой данных"}
        </button>

        {syncStatus && (
          <div className="p-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-800 text-[11px] text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700">
            {syncStatus}
          </div>
        )}
      </div>

      {/* 4. GUEST HOUSE SETTINGS */}
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-xs space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-wider text-black dark:text-white flex items-center gap-1.5">
          <Settings className="w-4 h-4" />
          Реквизиты гостевого дома
        </h2>

        <form onSubmit={handleSaveSettings} className="space-y-3 text-xs">
          <div>
            <label className="text-zinc-500 block mb-1">Название гостевого дома:</label>
            <input
              type="text"
              value={tempSettings.name}
              onChange={(e) => setTempSettings({ ...tempSettings, name: e.target.value })}
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-black dark:text-white font-medium"
            />
          </div>

          <div>
            <label className="text-zinc-500 block mb-1">ФИО владельца / ИП:</label>
            <input
              type="text"
              value={tempSettings.ownerName}
              onChange={(e) => setTempSettings({ ...tempSettings, ownerName: e.target.value })}
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-black dark:text-white font-medium"
            />
          </div>

          <div>
            <label className="text-zinc-500 block mb-1">Адрес объекта:</label>
            <input
              type="text"
              value={tempSettings.address}
              onChange={(e) => setTempSettings({ ...tempSettings, address: e.target.value })}
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-black dark:text-white"
            />
          </div>

          <div>
            <label className="text-zinc-500 block mb-1">Контактный телефон:</label>
            <input
              type="text"
              value={tempSettings.phone}
              onChange={(e) => setTempSettings({ ...tempSettings, phone: e.target.value })}
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-black dark:text-white"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-black text-white dark:bg-white dark:text-black rounded-xl font-semibold flex items-center justify-center gap-1.5 shadow-xs"
          >
            {settingsSaved ? <CheckCircle2 className="w-4 h-4" /> : null}
            {settingsSaved ? "Сохранено!" : "Сохранить реквизиты"}
          </button>
        </form>

        {/* Room configuration */}
        <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800">
          <label className="text-zinc-500 text-xs block mb-2 font-semibold">
            Номерной фонд ({tempSettings.rooms.length} номеров/объектов):
          </label>
          <div className="space-y-1.5 mb-3">
            {tempSettings.rooms.map((room, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-2 rounded-lg bg-zinc-50 dark:bg-zinc-800 text-xs"
              >
                <span className="text-black dark:text-white font-medium">{room}</span>
                {tempSettings.rooms.length > 1 && (
                  <button
                    onClick={() => handleRemoveRoom(idx)}
                    className="text-zinc-400 hover:text-black dark:hover:text-white p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Новый номер (напр. Шале №2)"
              value={newRoomName}
              onChange={(e) => setNewRoomName(e.target.value)}
              className="flex-1 px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-black dark:text-white"
            />
            <button
              onClick={handleAddRoom}
              className="px-3 py-2 bg-black text-white dark:bg-white dark:text-black rounded-xl text-xs font-semibold flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              Добавить
            </button>
          </div>
        </div>
      </div>

      {/* Share / QR Modal */}
      <ShareModal isOpen={isShareModalOpen} onClose={() => setIsShareModalOpen(false)} />

      {/* Cloud & Hosting Guide Modal */}
      <CloudGuideModal isOpen={isGuideModalOpen} onClose={() => setIsGuideModalOpen(false)} />
    </div>
  );
};
