import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Учет доходов и расходов гостевого дома | iOS",
  description: "Мобильное приложение для учета финансов гостевого дома с голосовым вводом, отчетами и экспортом в Excel и PDF.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "ГостевойДом",
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#000000",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <body className="bg-zinc-100 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 antialiased font-sans select-none overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
