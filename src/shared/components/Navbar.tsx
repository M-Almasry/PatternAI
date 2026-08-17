"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Scissors, Users, Sparkles, Home, FolderKanban } from "lucide-react";
import { cn } from "../utils/cn";

export function Navbar() {
  const pathname = usePathname();

  const navItems = [
    {
      href: "/",
      label: "الرئيسية",
      icon: Home,
      badge: null,
    },
    {
      href: "/studio",
      label: "استوديو البترونات",
      icon: Scissors,
      badge: "CAD",
    },
    {
      href: "/vision",
      label: "تحليل بالـ AI",
      icon: Sparkles,
      badge: "Vision",
    },
    {
      href: "/projects",
      label: "سجل المشاريع",
      icon: FolderKanban,
      badge: null,
    },
    {
      href: "/clients",
      label: "الزبائن والقياسات",
      icon: Users,
      badge: null,
    },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-stone-200 shadow-sm select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-2">
          {/* Quick Action Button (Left on RTL) */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/studio"
              className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-bold text-white bg-teal-700 hover:bg-teal-800 active:scale-95 rounded-2xl transition-all shadow-sm shadow-teal-900/10 min-h-[44px] cursor-pointer"
            >
              <Scissors className="w-4 h-4" />
              <span className="hidden sm:inline">توليد بترون فوري</span>
              <span className="sm:hidden">بترون فوري</span>
            </Link>
          </div>

          {/* Center Navigation Links (Visible on tablets and laptops >= 640px) */}
          <nav
            aria-label="القائمة الرئيسية"
            className="hidden sm:flex items-center gap-1 bg-stone-100/90 p-1.5 rounded-2xl border border-stone-200 overflow-x-auto"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all min-h-[40px] whitespace-nowrap cursor-pointer",
                    isActive
                      ? "bg-white text-teal-900 shadow-sm border border-stone-200/80 font-black"
                      : "text-stone-600 hover:text-stone-900 hover:bg-stone-200/60 active:scale-95"
                  )}
                >
                  <Icon className={cn("w-4 h-4", isActive ? "text-teal-700" : "text-stone-400")} />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span
                      className={cn(
                        "text-[10px] font-mono px-1.5 py-0.2 rounded-full font-bold",
                        isActive
                          ? "bg-teal-100 text-teal-800"
                          : "bg-stone-200 text-stone-600"
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Logo / Brand Name (Right on RTL) */}
          <Link href="/" className="flex items-center gap-2.5 group cursor-pointer shrink-0">
            <div className="text-right">
              <span className="block text-xl sm:text-2xl font-black tracking-tight text-stone-900 group-hover:text-teal-800 transition-colors">
                Pattern<span className="text-teal-700">AI</span>
              </span>
              <span className="block text-[10px] sm:text-xs font-medium text-stone-500 -mt-1 font-sans">
                استوديو البترونات الذكي
              </span>
            </div>
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-teal-700 text-white flex items-center justify-center shadow-md shadow-teal-900/20 group-hover:scale-105 transition-transform">
              <Scissors className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
          </Link>
        </div>
      </div>

      {/* Mobile Bottom Navigation Bar (Visible only on screens < 640px) */}
      <div className="sm:hidden flex items-center justify-around p-1.5 bg-stone-100 border-t border-stone-200">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-1 py-1 px-2 rounded-xl text-[11px] font-bold transition-all min-h-[44px] cursor-pointer",
                isActive ? "text-teal-900 bg-white shadow-sm font-black" : "text-stone-600 hover:text-stone-900"
              )}
            >
              <Icon className={cn("w-4 h-4", isActive ? "text-teal-700" : "text-stone-400")} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </header>
  );
}
