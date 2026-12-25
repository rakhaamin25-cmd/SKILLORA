"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import {
  LayoutDashboard,
  Gamepad2,
  Users,
  ClipboardCheck,
  TrendingUp,
  Target,
  History,
  Award,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  Radio,
  FileBarChart2,
  Wand2,
  Building2,
  GraduationCap,
  ShieldCheck,
  Layers,
  CreditCard,
  Activity,
  ScrollText,
  FolderKanban,
  QrCode,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { Avatar } from "@/components/ui/primitives";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/components/providers/AuthProvider";
import { ROLE_LABELS } from "@/lib/auth/rbac";
import { calculateLevel, cn } from "@/lib/utils";
import type { UserRole } from "@/lib/types";
import { idLabel } from "@/lib/i18n/indonesian";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_BY_ROLE: Record<UserRole, NavItem[]> = {
  student: [
    { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { label: "Game Center", href: "/games", icon: Gamepad2 },
    { label: "Virtual Board", href: "/board-game/SKL-402", icon: Layers },
    { label: "Hybrid QR Board", href: "/board/scan", icon: QrCode },
    { label: "Multiplayer", href: "/multiplayer", icon: Users },
    { label: "Assessment Center", href: "/assessments", icon: ClipboardCheck },
    { label: "My Skill Profile", href: "/skills", icon: TrendingUp },
    { label: "Development Plan", href: "/development-plan", icon: Target },
    { label: "Mission History", href: "/history", icon: History },
    { label: "Achievements", href: "/achievements", icon: Award },
    { label: "Settings", href: "/settings", icon: Settings },
  ],
  facilitator: [
    { label: "Overview", href: "/facilitator", icon: LayoutDashboard },
    { label: "Sessions", href: "/facilitator/sessions", icon: Layers },
    { label: "Hybrid QR Monitor", href: "/facilitator/hybrid", icon: Radio },
    { label: "Cetak QR Kartu", href: "/facilitator/qr-cards", icon: QrCode },
    { label: "Game Library", href: "/facilitator/games", icon: Gamepad2 },
    { label: "Participants", href: "/facilitator/participants", icon: Users },
    { label: "Teams", href: "/facilitator/teams", icon: FolderKanban },
    { label: "Mission Creator", href: "/facilitator/missions", icon: Wand2 },
    { label: "Live Monitoring", href: "/facilitator/monitoring", icon: Radio },
    { label: "Evaluation Center", href: "/facilitator/evaluations", icon: ClipboardCheck },
    { label: "Reports", href: "/facilitator/reports", icon: FileBarChart2 },
    { label: "Settings", href: "/settings", icon: Settings },
  ],
  institution: [
    { label: "Overview", href: "/institution", icon: LayoutDashboard },
    { label: "Students", href: "/institution/students", icon: GraduationCap },
    { label: "Facilitators", href: "/institution/facilitators", icon: Users },
    { label: "Programs", href: "/institution/programs", icon: Building2 },
    { label: "Skill Analytics", href: "/institution/analytics", icon: Activity },
    { label: "Reports", href: "/institution/reports", icon: FileBarChart2 },
    { label: "Settings", href: "/settings", icon: Settings },
  ],
  super_admin: [
    { label: "Overview", href: "/admin", icon: LayoutDashboard },
    { label: "User Directory", href: "/admin/users", icon: Users },
    { label: "Institutions", href: "/admin/institutions", icon: Building2 },
    { label: "Content & Games", href: "/admin/content", icon: Gamepad2 },
    { label: "Mission Creator", href: "/facilitator/missions", icon: Wand2 },
    { label: "Subscriptions", href: "/admin/subscriptions", icon: CreditCard },
    { label: "System Analytics", href: "/admin/analytics", icon: Activity },
    { label: "Settings", href: "/settings", icon: ShieldCheck },
  ],
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const reducedMotion = useReducedMotion();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [learningXp, setLearningXp] = useState<number | null>(null);

  useEffect(() => {
    if (user?.role !== "student") return;
    const controller = new AbortController();
    fetch("/api/skills", { signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => setLearningXp(data?.progress?.xp ?? null))
      .catch(() => {});
    return () => controller.abort();
  }, [user?.id, user?.role, pathname]);

  const role: UserRole = user?.role ?? "student";
  const navItems = NAV_BY_ROLE[role];
  const levelInfo = calculateLevel(learningXp ?? user?.xp ?? 0);

  const mobileBottomItems =
    role === "student"
      ? navItems.slice(0, 5)
      : role === "facilitator"
      ? [navItems[0], navItems[1], navItems[5], navItems[6], navItems[7]]
      : navItems.slice(0, 4);

  const isActive = (href: string) => {
    if (href === "/dashboard" || href === "/facilitator" || href === "/institution" || href === "/admin") {
      return pathname === href;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <div className="min-h-screen flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-[#E2DAF4] bg-white/95 backdrop-blur-md z-30">
        <div className="flex h-16 items-center px-6 border-b border-[#F2EDF9]">
          <BrandLogo href={role === "student" ? "/dashboard" : `/${role === "super_admin" ? "admin" : role}`} showTagline />
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "text-[#321652] font-semibold"
                    : "text-[#63567D] hover:bg-[#F6F3FC] hover:text-[#321652]"
                )}
              >
                {active && (
                  <motion.span
                    layoutId={reducedMotion ? undefined : "skillora-active-nav"}
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-r from-[#EFEAF9] to-[#FDECF3] shadow-[inset_3px_0_0_#7E6AE0]"
                  />
                )}
                <Icon className={cn("relative z-10 h-4.5 w-4.5", active ? "text-[#7E6AE0]" : "text-[#8A80A5]")} />
                <span className="relative z-10">{idLabel(item.label)}</span>
              </Link>
            );
          })}
        </div>

        {/* User Summary Footer */}
        <div className="p-3 border-t border-[#F2EDF9] space-y-2">
          {role === "student" && (
            <div className="rounded-xl bg-[#F6F3FC] p-3">
              <div className="flex items-center justify-between text-xs font-semibold text-[#321652]">
                <span>Level {levelInfo.level} · {levelInfo.title}</span>
                <span>{learningXp ?? user?.xp ?? 0} XP</span>
              </div>
              <div className="mt-1.5 h-1.5 w-full rounded-full bg-white overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#8B7BEA] via-[#B984E3] to-[#F28AB2]"
                  style={{ width: `${levelInfo.progressPercent}%` }}
                />
              </div>
            </div>
          )}
          <div className="flex items-center gap-2.5 rounded-xl px-2 py-1.5">
            <Avatar name={user?.fullName ?? "User"} className="h-8.5 w-8.5" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-[#2E1A4D]">
                {loading ? "Loading..." : user?.fullName ?? "Guest"}
              </p>
              <p className="truncate text-[11px] text-[#7A7094]">{ROLE_LABELS[role]}</p>
            </div>
            <button
              type="button"
              onClick={logout}
              title="Sign out"
              className="rounded-lg p-1.5 text-[#7A7094] hover:bg-[#FDECF0] hover:text-[#DC5473] transition-colors cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-[#2E1A4D]/40" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-10 flex w-72 flex-col bg-white h-full shadow-2xl">
            <div className="flex h-16 items-center justify-between px-5 border-b border-[#F2EDF9]">
              <BrandLogo showTagline />
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="rounded-lg p-1.5 text-[#6C5D85] hover:bg-[#EFEAF9]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium",
                      active ? "bg-[#EFEAF9] text-[#321652] font-semibold" : "text-[#62587D] hover:bg-[#F6F3FC]"
                    )}
                  >
                    <Icon className="h-4.5 w-4.5" />
                    <span>{idLabel(item.label)}</span>
                  </Link>
                );
              })}
            </div>
            <div className="p-4 border-t border-[#F2EDF9]">
              <button
                type="button"
                onClick={logout}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FDECF0] py-2.5 text-sm font-semibold text-[#A82A3F]"
              >
                <LogOut className="h-4 w-4" />
                Keluar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Navigation */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[#E2DAF4] bg-white/85 backdrop-blur-md px-4 sm:px-6 lg:px-8 no-print">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-xl p-2 text-[#321652] hover:bg-[#EFEAF9]"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="lg:hidden">
              <BrandLogo />
            </div>
            <div className="hidden lg:flex items-center gap-2">
              <Badge variant="default" className="capitalize">
                {ROLE_LABELS[role]} Workspace
              </Badge>
              <span className="text-xs text-[#8A80A5]">•</span>
              <span className="text-xs text-[#6C5D85]">
                {user?.institutionName ?? "SKILLORA Digital Platform"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {role === "student" && (
              <Link
                href="/multiplayer"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-[#EFEAF9] px-3 py-1.5 text-xs font-semibold text-[#321652] hover:bg-[#E4D8FA] transition-colors"
              >
                <Users className="h-3.5 w-3.5" />
                Gabung Ruang
              </Link>
            )}
            <Link
              href="/achievements"
              className="relative rounded-xl p-2 text-[#6C5D85] hover:bg-[#EFEAF9] hover:text-[#321652]"
              title="Notifications & Achievements"
            >
              <Bell className="h-4.5 w-4.5" />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#2FA884]" />
            </Link>
            <Link href="/settings" className="hidden sm:flex items-center gap-2 rounded-xl pl-1 pr-2.5 py-1 hover:bg-[#F6F3FC]">
              <Avatar name={user?.fullName ?? "User"} className="h-8 w-8" />
              <span className="text-xs font-semibold text-[#2E1A4D]">{user?.fullName?.split(" ")[0] ?? "Account"}</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 pb-24 lg:pb-10 max-w-[1400px] w-full mx-auto">
          {children}
        </main>

        {/* Mobile Bottom Nav */}
        <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[#E2DAF4] bg-white/95 backdrop-blur-md px-2 py-1.5 no-print">
          <div className="flex items-center justify-around">
            {mobileBottomItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1.5 text-[10px] font-semibold transition-colors",
                    active ? "text-[#7E6AE0]" : "text-[#7E7498]"
                  )}
                >
                  <Icon className={cn("h-5 w-5", active && "text-[#7E6AE0]")} />
                  <span className="truncate max-w-[60px]">{item.label.split(" ")[0]}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
