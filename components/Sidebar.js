"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sun,
  CheckSquare,
  BookOpen,
  Wallet,
  StickyNote,
  Calendar,
  Briefcase,
  Settings,
  Feather,
} from "lucide-react";

const navItems = [
  { href: "/", label: "Today", icon: Sun },
  { href: "/tasks", label: "Tasks", icon: CheckSquare },
  { href: "/jobs", label: "Job Tracker", icon: Briefcase },
  { href: "/money", label: "Money", icon: Wallet },
  { href: "/diary", label: "Diary", icon: BookOpen },
  { href: "/stories", label: "Stories", icon: Feather },
  { href: "/notes", label: "Notes", icon: StickyNote },
  { href: "/calendar", label: "Calendar", icon: Calendar },
];

export default function Sidebar() {
  const pathname = usePathname();

  const isActive = (href) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(href + "/");
  };

  return (
    <aside className="hidden md:flex md:flex-col md:w-56 md:shrink-0 soft-card min-h-screen px-4 py-6 sticky top-0 h-screen rounded-r-3xl">
      {/* Brand / Title */}
      <Link href="/" className="px-2 mb-8 block">
        <h1 className="font-serif text-xl font-semibold tracking-tight text-ink">
          My Diary
        </h1>
        <p className="text-xs text-muted mt-0.5">Personal Life Dashboard</p>
      </Link>

      {/* Main links */}
      <nav className="flex-1 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-full text-sm transition-colors duration-150 ${
                active
                  ? "bg-accent-soft text-accent font-medium"
                  : "text-ink/80 hover:bg-white/10 hover:text-ink"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" strokeWidth={active ? 2.2 : 1.8} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Settings at bottom */}
      <div className="pt-4 border-t border-line">
        <Link
          href="/settings"
          className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors duration-150 ${
            isActive("/settings")
              ? "bg-accent-soft text-accent font-medium"
              : "text-ink/80 hover:bg-paper hover:text-ink"
          }`}
        >
          <Settings className="w-4 h-4 shrink-0" strokeWidth={isActive("/settings") ? 2.2 : 1.8} />
          <span>Settings</span>
        </Link>
      </div>
    </aside>
  );
}
