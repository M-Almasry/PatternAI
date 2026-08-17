"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Scissors, Users, Sparkles } from "lucide-react";
import { cn } from "../utils/cn";

export function Navbar() {
  const pathname = usePathname();

  const navItems = [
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
      badge: "الرئيسي",
    },
    {
      href: "/vision",
      label: "تحليل صورة بالـ AI",
      icon: Sparkles,
      badge: "Gemini",
    },
  ];

  return (
    <header className="sticky top-0 z-40 bg-stone-50/90 backdrop-blur-md border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Action Helper */}
          <div className="flex items-center gap-3">
            <Link
              href="/studio"
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-xl transition-all shadow-sm shadow-teal-900/10 min-h-[44px]"
            >
              <Scissors className="w-4 h-4" />
              <span>توليد بترون فوري</span>
            </Link>
          </div>

          {/* Center Navigation Links */}
          <nav className="hidden md:flex items-center gap-1.5 bg-stone-200/70 p-1.5 rounded-2xl border border-stone-300/60">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2.5 rounded-xl text-base font-semibold transition-all select-none min-h-[44px]",
                    isActive
                      ? "bg-white text-teal-900 shadow-sm shadow-stone-900/5 font-bold"
                      : "text-stone-700 hover:text-stone-950 hover:bg-white/50"
                  )}
                >
                  {item.badge && (
                    <span
                      className={cn(
                        "text-[11px] px-2 py-0.5 rounded-full font-bold",
                        isActive
                          ? "bg-teal-100 text-teal-800"
                          : "bg-stone-300 text-stone-700"
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                  <span>{item.label}</span>
                  <Icon className={cn("w-5 h-5", isActive ? "text-teal-700" : "text-stone-500")} />
                </Link>
              );
            })}
          </nav>

          {/* Logo / Brand Name */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="text-right">
              <span className="block text-2xl font-black tracking-tight text-stone-900 group-hover:text-teal-800 transition-colors">
                Pattern<span className="text-teal-700">AI</span>
              </span>
              <span className="block text-xs font-medium text-stone-500 -mt-1">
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
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-1 py-1.5 px-3 rounded-xl text-xs font-semibold",
                isActive ? "text-teal-800 bg-white shadow-sm" : "text-stone-600"
              )}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </header>
  );
}
