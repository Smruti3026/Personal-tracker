"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sun,
  CheckSquare,
  BookOpen,
  StickyNote,
  MoreHorizontal,
  Wallet,
  Calendar,
  Briefcase,
  Settings,
  Feather,
  X,
} from "lucide-react";

const primaryItems = [
  { href: "/", label: "Today", icon: Sun },
  { href: "/tasks", label: "Tasks", icon: CheckSquare },
  { href: "/diary", label: "Diary", icon: BookOpen },
  { href: "/notes", label: "Notes", icon: StickyNote },
];

const moreItems = [
  { href: "/jobs", label: "Jobs", icon: Briefcase },
  { href: "/money", label: "Money", icon: Wallet },
  { href: "/stories", label: "Stories", icon: Feather },
  { href: "/calendar", label: "Calendar", icon: Calendar },
  { href: "/settings", label: "Settings", icon: Settings },
];

export default function BottomNav() {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);

  const isActive = (href) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(href + "/");
  };

  const isMoreActive = moreItems.some((item) => isActive(item.href));

  return (
    <>
      {/* Slide-up "More" menu on mobile */}
      {moreOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-black/60"
          onClick={() => setMoreOpen(false)}
        >
          <div
            className="absolute bottom-[5.5rem] left-3 right-3 soft-card rounded-3xl p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3 px-2">
              <span className="font-serif text-base font-medium text-ink">More</span>
              <button
                onClick={() => setMoreOpen(false)}
                className="p-1 text-muted hover:text-ink rounded-lg"
                aria-label="Close menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 min-[380px]:grid-cols-3 gap-2">
              {moreItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMoreOpen(false)}
                    className={`flex flex-col items-center gap-1.5 py-3 px-2 rounded-lg text-xs transition-colors duration-150 ${
                      active
                        ? "bg-accent-soft text-accent font-medium"
                        : "text-ink/80 hover:bg-paper"
                    }`}
                  >
                    <Icon className="w-5 h-5" strokeWidth={active ? 2.2 : 1.8} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Bottom navigation bar */}
      <nav className="md:hidden fixed bottom-2 left-2 right-2 z-30 soft-card rounded-2xl h-[4.25rem] px-1.5 pb-[env(safe-area-inset-bottom)] flex items-center justify-around gap-1">
        {primaryItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-1 min-w-0 flex-1 py-1.5 rounded-xl text-[10px] sm:text-[11px] transition-colors duration-150 ${
                active ? "text-accent font-medium" : "text-muted hover:text-ink"
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" strokeWidth={active ? 2.2 : 1.8} />
              <span className="truncate w-full text-center leading-tight">{item.label}</span>
            </Link>
          );
        })}

        <button
          onClick={() => setMoreOpen((prev) => !prev)}
          className={`flex flex-col items-center justify-center gap-1 min-w-0 flex-1 py-1.5 rounded-xl text-[10px] sm:text-[11px] transition-colors duration-150 ${
            moreOpen || isMoreActive
              ? "text-accent font-medium"
              : "text-muted hover:text-ink"
          }`}
        >
          <MoreHorizontal className="w-5 h-5 shrink-0" strokeWidth={1.8} />
          <span className="truncate w-full text-center leading-tight">More</span>
        </button>
      </nav>
    </>
  );
}
