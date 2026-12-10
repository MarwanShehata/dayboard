import type { Metadata } from "next";
import "./globals.css";
import "./fonts.css";

export const metadata: Metadata = {
  title: "Dayboard — личный кабинет дня",
  description:
    "Привычки, календарь, развлечения и новости с объяснимой подборкой. Тестовое задание для CashFactories.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className="antialiased">
      <body className="min-h-screen bg-paper text-ink">{children}</body>
    </html>
  );
}
