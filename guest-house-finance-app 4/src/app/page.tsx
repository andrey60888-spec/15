"use client";

import React, { useState, useEffect } from "react";
import { IPhoneContainer } from "@/components/IPhoneContainer";
import { TabBar, TabKey } from "@/components/TabBar";
import { HomeView } from "@/components/HomeView";
import { TransactionsView } from "@/components/TransactionsView";
import { ReportsView } from "@/components/ReportsView";
import { ExportSettingsView } from "@/components/ExportSettingsView";
import { VoiceInputModal } from "@/components/VoiceInputModal";
import { NewTransactionModal } from "@/components/NewTransactionModal";
import { PdfPreviewModal } from "@/components/PdfPreviewModal";
import { Transaction, GuestHouseSettings } from "@/types";
import {
  loadLocalTransactions,
  saveLocalTransactions,
  loadLocalSettings,
  saveLocalSettings,
} from "@/lib/storage";
import { exportTransactionsToExcel } from "@/lib/exportExcel";

export default function Page() {
  const [activeTab, setActiveTab] = useState<TabKey>("home");
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [settings, setSettings] = useState<GuestHouseSettings>(loadLocalSettings());
  const [isDark, setIsDark] = useState(false);

  // Modals state
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const [isNewTxOpen, setIsNewTxOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);

  // Load from local device on initial mount
  useEffect(() => {
    const loaded = loadLocalTransactions();
    setTransactions(loaded);
    const loadedSettings = loadLocalSettings();
    setSettings(loadedSettings);
  }, []);

  // Save transactions to local storage whenever updated
  const handleUpdateTransactions = (newTxList: Transaction[]) => {
    setTransactions(newTxList);
    saveLocalTransactions(newTxList);
  };

  // Save settings
  const handleUpdateSettings = (newSettings: GuestHouseSettings) => {
    setSettings(newSettings);
    saveLocalSettings(newSettings);
  };

  // Add or Edit Transaction
  const handleSaveTransaction = (
    txData: Omit<Transaction, "id">,
    editId?: string
  ) => {
    if (editId) {
      // Update existing
      const updated = transactions.map((t) =>
        t.id === editId ? { ...t, ...txData } : t
      );
      handleUpdateTransactions(updated);
    } else {
      // Add new
      const newTx: Transaction = {
        ...txData,
        id: `tx-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        createdAt: new Date().toISOString(),
      };
      const updated = [newTx, ...transactions];
      handleUpdateTransactions(updated);
    }
    setEditingTx(null);
  };

  // Delete Transaction
  const handleDeleteTransaction = (id: string) => {
    const updated = transactions.filter((t) => t.id !== id);
    handleUpdateTransactions(updated);
  };

  // Export Excel handler
  const handleExportExcel = (periodTitle = "Все время") => {
    exportTransactionsToExcel(transactions, settings, periodTitle);
  };

  // Export PDF handler
  const handleExportPdf = () => {
    setIsPdfModalOpen(true);
  };

  return (
    <IPhoneContainer
      isDark={isDark}
      onToggleDark={() => setIsDark(!isDark)}
    >
      {/* 1. Home / Dashboard */}
      {activeTab === "home" && (
        <HomeView
          transactions={transactions}
          settings={settings}
          onOpenVoice={() => setIsVoiceOpen(true)}
          onOpenNew={() => {
            setEditingTx(null);
            setIsNewTxOpen(true);
          }}
          onSelectTab={setActiveTab}
          onSelectTransaction={(tx) => {
            setEditingTx(tx);
            setIsNewTxOpen(true);
          }}
        />
      )}

      {/* 2. Operations / Transactions Ledger */}
      {activeTab === "transactions" && (
        <TransactionsView
          transactions={transactions}
          onOpenNew={() => {
            setEditingTx(null);
            setIsNewTxOpen(true);
          }}
          onEdit={(tx) => {
            setEditingTx(tx);
            setIsNewTxOpen(true);
          }}
          onDelete={handleDeleteTransaction}
        />
      )}

      {/* 3. Reports & Analytics */}
      {activeTab === "reports" && (
        <ReportsView
          transactions={transactions}
          settings={settings}
          onExportExcel={handleExportExcel}
          onExportPdf={handleExportPdf}
        />
      )}

      {/* 4. Export & Settings */}
      {activeTab === "export" && (
        <ExportSettingsView
          transactions={transactions}
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          onUpdateTransactions={handleUpdateTransactions}
          onExportExcel={handleExportExcel}
          onExportPdf={handleExportPdf}
        />
      )}

      {/* iOS Tab Bar */}
      <TabBar
        activeTab={activeTab}
        onTabChange={(tab) => {
          if (tab === "voice") {
            setIsVoiceOpen(true);
          } else {
            setActiveTab(tab);
          }
        }}
        onOpenVoice={() => setIsVoiceOpen(true)}
      />

      {/* Voice Input Modal */}
      <VoiceInputModal
        isOpen={isVoiceOpen}
        onClose={() => setIsVoiceOpen(false)}
        onSave={(tx) => handleSaveTransaction(tx)}
        rooms={settings.rooms}
      />

      {/* Manual New / Edit Transaction Modal */}
      <NewTransactionModal
        isOpen={isNewTxOpen}
        onClose={() => {
          setIsNewTxOpen(false);
          setEditingTx(null);
        }}
        onSave={handleSaveTransaction}
        editTransaction={editingTx}
        rooms={settings.rooms}
      />

      {/* PDF Preview and Export Modal */}
      <PdfPreviewModal
        isOpen={isPdfModalOpen}
        onClose={() => setIsPdfModalOpen(false)}
        transactions={transactions}
        settings={settings}
      />
    </IPhoneContainer>
  );
}
