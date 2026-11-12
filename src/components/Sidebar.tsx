"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Layers,
  Trophy,
  LineChart,
  Award,
  User,
  Box,
} from "lucide-react";

interface SidebarProps {
  activeItem?: string;
}

export default function Sidebar({ activeItem }: SidebarProps) {
  const pathname = usePathname();

  const NAV_ITEMS = [
    { label: "Dashboard", href: "/quizzes", icon: LayoutDashboard },
    { label: "Quizzes", href: "/quizzes", icon: Layers },
    { label: "Leaderboard", href: "/leaderboard", icon: Trophy },
    { label: "Progress", href: "#progress", icon: LineChart },
    { label: "Achievements", href: "#achievements", icon: Award },
    { label: "Profile", href: "#profile", icon: User },
  ];

  return (
    <aside className="w-60 shrink-0 flex flex-col justify-between border-r border-white/5 bg-[#0b0918]/70 p-5 backdrop-blur-xl min-h-[calc(100vh-65px)]">
      <div className="flex flex-col gap-6">
        <Link href="/" className="flex items-center gap-2.5 px-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 via-purple-600 to-fuchsia-600 shadow-[0_0_15px_rgba(168,85,247,0.4)]">
            <Box className="h-4 w-4 text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight text-white">
            Quiz<span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-fuchsia-400">Craft</span>
          </span>
        </Link>

        <div className="flex flex-col gap-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isCurrentActive =
              activeItem === item.label ||
              (!activeItem && pathname === item.href && (item.label === "Dashboard" || item.label === "Leaderboard"));

            return (
              <Link
                key={item.label}
                href={item.href}
                className={`flex items-center gap-3.5 rounded-2xl px-4 py-2.5 text-sm font-medium transition-all ${
                  isCurrentActive
                    ? "bg-gradient-to-r from-purple-600/40 via-violet-600/30 to-purple-600/10 text-white border border-purple-500/40 shadow-[0_0_20px_rgba(168,85,247,0.25)]"
                    : "text-zinc-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <Icon className={`h-4 w-4 ${isCurrentActive ? "text-purple-300" : "text-zinc-400"}`} />
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl border border-purple-500/25 bg-gradient-to-br from-purple-900/30 via-violet-950/20 to-black/40 p-3.5 shadow-lg flex flex-col items-center text-center gap-2">
        <div className="w-12 h-12 rounded-xl overflow-hidden shadow-[0_0_15px_rgba(168,85,247,0.4)] border border-purple-400/30">
          <img
            src="/images/icon-gem.jpg"
            alt="Streak Gem"
            className="w-full h-full object-cover"
          />
        </div>
        <div>
          <h4 className="text-xs font-semibold text-white">Keep the streak!</h4>
          <p className="text-[11px] text-amber-300 font-medium">5 days in a row 🔥</p>
        </div>
      </div>
    </aside>
  );
}
