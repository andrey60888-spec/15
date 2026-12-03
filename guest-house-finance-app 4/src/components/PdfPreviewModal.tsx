"use client";

import React, { useState } from "react";
import { X, Download, Printer, Loader2 } from "lucide-react";
import { Transaction, GuestHouseSettings } from "@/types";
import { PdfReportTemplate } from "./PdfReportTemplate";
import { generatePdfFromElement } from "@/lib/exportPdf";

interface PdfPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  transactions: Transaction[];
  settings: GuestHouseSettings;
  periodTitle?: string;
}

export const PdfPreviewModal: React.FC<PdfPreviewModalProps> = ({
  isOpen,
  onClose,
  transactions,
  settings,
  periodTitle = "Финансовый отчет",
}) => {
  const [isGenerating, setIsGenerating] = useState(false);

  if (!isOpen) return null;

  const handleDownloadPdf = async () => {
    setIsGenerating(true);
    try {
      const dateTag = new Date().toISOString().split("T")[0];
      await generatePdfFromElement("pdf-report-root", `Финансовый_отчет_${dateTag}.pdf`);
    } catch (err) {
      console.error("PDF generation failed:", err);
      alert("Не удалось сформировать PDF. Попробуйте нажать 'Печать'.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-2 sm:p-6 overflow-y-auto">
      <div className="w-full max-w-4xl bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl flex flex-col max-h-[95vh] overflow-hidden border border-zinc-200 dark:border-zinc-800">
        {/* Header */}
        <div className="px-6 py-4 flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 shrink-0">
          <div>
            <h3 className="font-bold text-base text-black dark:text-white">
              Печать и экспорт PDF
            </h3>
            <p className="text-xs text-zinc-500">
              Официальный финансовый отчет гостевого дома
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3 py-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-black dark:text-white rounded-xl text-xs font-medium flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Печать</span>
            </button>
            <button
              onClick={handleDownloadPdf}
              disabled={isGenerating}
              className="px-4 py-2 bg-black text-white dark:bg-white dark:text-black rounded-xl text-xs font-semibold flex items-center gap-1.5 hover:opacity-90 active:scale-95 disabled:opacity-50"
            >
              {isGenerating ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span>{isGenerating ? "Создание..." : "Скачать PDF"}</span>
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 flex items-center justify-center hover:bg-zinc-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scaled Preview Sheet */}
        <div className="p-4 overflow-auto flex-1 bg-zinc-100 dark:bg-zinc-950 flex justify-center">
          <div className="shadow-lg border border-zinc-300 rounded overflow-hidden origin-top scale-[0.65] sm:scale-[0.85] md:scale-95 transition-transform my-2">
            <PdfReportTemplate
              transactions={transactions}
              settings={settings}
              periodTitle={periodTitle}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
