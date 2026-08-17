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
      href: "/clients",
      label: "الزبائن والقياسات",
      icon: Users,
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
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200 shadow-sm select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Quick Action Button */}
          <div className="flex items-center gap-3">
            <Link
              href="/studio"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-white bg-teal-700 hover:bg-teal-800 active:scale-95 rounded-xl transition-all shadow-sm shadow-teal-900/10 min-h-[44px] cursor-pointer"
            >
              <Scissors className="w-4 h-4" />
              <span>توليد بترون فوري</span>
            </Link>
          </div>

          {/* Center Navigation Links (Desktop) */}
          <nav
            aria-label="القائمة الرئيسية"
            className="hidden md:flex items-center gap-1 bg-stone-100/90 p-1.5 rounded-2xl border border-stone-200"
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
                    "flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all min-h-[44px] cursor-pointer",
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
                        "text-[10px] font-mono px-2 py-0.5 rounded-full font-bold",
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

          {/* Logo / Brand Name */}
          <Link href="/" className="flex items-center gap-3 group cursor-pointer">
            <div className="text-right">
              <span className="block text-2xl font-black tracking-tight text-stone-900 group-hover:text-teal-800 transition-colors">
                Pattern<span className="text-teal-700">AI</span>
              </span>
              <span className="block text-xs font-medium text-stone-500 -mt-1 font-sans">
                استوديو البترونات الذكي
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-teal-700 text-white flex items-center justify-center shadow-md shadow-teal-900/20 group-hover:scale-105 transition-transform">
              <Scissors className="w-6 h-6" />
            </div>
          </Link>
        </div>
      </div>

      {/* Mobile Navigation Bar */}
      <div className="md:hidden flex items-center justify-around p-2 bg-stone-100 border-t border-stone-200">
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
                "flex flex-col items-center gap-1 py-1.5 px-2.5 rounded-xl text-[11px] font-bold transition-all min-h-[44px] cursor-pointer",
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
