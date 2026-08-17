import type { Metadata } from "next";
import { Tajawal, Readex_Pro } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/shared/components/Toast";
import { Navbar } from "@/shared/components/Navbar";

const tajawal = Tajawal({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700", "800", "900"],
  variable: "--font-tajawal",
  display: "swap",
});

const readex = Readex_Pro({
  subsets: ["arabic", "latin"],
  weight: ["400", "600", "700"],
  variable: "--font-readex",
  display: "swap",
});

export const metadata: Metadata = {
  title: "PatternAI — استوديو تفصيل ورسم البترونات الذكي",
  description:
    "أداة تفصيل هندسية متطورة تترجم قياسات الزبونة وصور الموديلات إلى بترونات خياطة دقيقة جاهزة للطباعة والقص الفوري (A4/A3/A0)",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={`${tajawal.variable} ${readex.variable}`}>
      <body className="bg-stone-50 text-stone-900 font-sans min-h-screen flex flex-col antialiased selection:bg-teal-200 selection:text-teal-900">
        <ToastProvider>
          <Navbar />
          <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {children}
          </main>
          <footer className="border-t border-stone-200 bg-white/70 py-6 text-center text-xs text-stone-500">
            <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
              <span className="font-mono">
                PatternAI Engine & Atelier Studio v1.0
              </span>
              <span>
                مصمم خصيصاً لدعم الحرفية ودقة الخياطة والتفصيل
              </span>
            </div>
          </footer>
        </ToastProvider>
      </body>
    </html>
  );
}
