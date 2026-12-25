"use client";

import React from "react";
import {
  Clock,
  Compass,
  Lightbulb,
  MessageSquare,
  ShieldAlert,
  Sparkles,
  Target,
  TrendingUp,
  Users,
} from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { Avatar } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";
import type { EvaluationDimension } from "@/lib/types";

/**
 * Circular SVG countdown timer with signature SKILLORA lavender -> pink gradient ring.
 */
export function CircularTimer({
  remainingSeconds,
  totalSeconds,
  size = 84,
}: {
  remainingSeconds: number;
  totalSeconds: number;
  size?: number;
}) {
  const safeTotal = Math.max(1, totalSeconds);
  const clamped = Math.max(0, Math.min(safeTotal, remainingSeconds));
  const ratio = clamped / safeTotal;
  const stroke = 6;
  const radius = (size - stroke * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - ratio);

  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  const label = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  const isLow = clamped <= Math.min(60, Math.max(10, safeTotal * 0.15));
  const isUrgent = clamped <= Math.min(15, Math.max(5, safeTotal * 0.06));
  const uid = React.useId().replace(/:/g, "");

  return (
    <div
      className="relative inline-flex items-center justify-center rounded-full bg-white shadow-[0_8px_24px_-6px_rgba(126,106,224,0.28)]"
      style={{ width: size, height: size }}
      aria-label={`Sisa waktu ${label}`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id={`timerGrad_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={isUrgent ? "#DC5473" : isLow ? "#E5A13B" : "#8B7BEA"} />
            <stop offset="100%" stopColor={isUrgent ? "#F28AB2" : isLow ? "#F4A592" : "#F28AB2"} />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#EFEAF9"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#timerGrad_${uid})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-all duration-300 ease-linear"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className={cn(
            "font-heading font-extrabold tabular-nums tracking-tight leading-none",
            size >= 80 ? "text-base" : "text-sm",
            isUrgent ? "text-[#DC5473]" : isLow ? "text-[#C67A19]" : "text-[#2E1A4D]"
          )}
        >
          {label}
        </span>
      </div>
    </div>
  );
}

/**
 * Top game chrome header inspired by SKILLORA's clean 3-zone session bar.
 */
export function GameSessionTopBar({
  sessionLabel,
  remainingSeconds,
  totalSeconds,
  playerName,
  teamLabel,
}: {
  sessionLabel: string;
  remainingSeconds: number;
  totalSeconds: number;
  playerName: string;
  teamLabel: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E2DAF4] bg-white/95 px-4 py-3 shadow-[0_6px_22px_-8px_rgba(90,66,152,0.12)] backdrop-blur-md">
      <div className="flex items-center gap-3">
        <BrandLogo compact showTagline href="/games" />
      </div>

      <div className="flex items-center gap-3">
        <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#DDD4F3] bg-[#F6F3FC] px-3.5 py-1.5 text-xs font-bold text-[#321652]">
          <Clock className="h-3.5 w-3.5 text-[#7E6AE0]" />
          {sessionLabel}
        </span>
        <CircularTimer remainingSeconds={remainingSeconds} totalSeconds={totalSeconds} size={74} />
      </div>

      <div className="flex items-center gap-2.5 rounded-full border border-[#E2DAF4] bg-[#FAF8FE] py-1 pl-1.5 pr-4">
        <Avatar name={playerName} className="h-9 w-9" />
        <div className="leading-tight">
          <p className="text-xs font-bold text-[#2E1A4D] max-w-[130px] truncate">{playerName}</p>
          <p className="text-[10px] font-medium text-[#7A6A94]">{teamLabel}</p>
        </div>
      </div>
    </div>
  );
}

/**
 * Pastel vector mission illustration for the left Mission Card (no external image needed).
 */
export function MissionIllustration({ slug }: { slug: string }) {
  if (slug.includes("sustainable")) {
    return (
      <svg viewBox="0 0 280 140" className="w-full h-36 rounded-xl border border-[#E2DAF4] bg-gradient-to-b from-[#E7F4FF] via-[#F2F7FA] to-[#E6F4E8]">
        {/* Sun & clouds */}
        <circle cx="235" cy="28" r="14" fill="#FFE28A" opacity="0.9" />
        <ellipse cx="64" cy="30" rx="22" ry="9" fill="#FFFFFF" opacity="0.85" />
        <ellipse cx="82" cy="26" rx="16" ry="8" fill="#FFFFFF" opacity="0.9" />
        {/* University building */}
        <rect x="44" y="48" width="128" height="62" rx="4" fill="#EFE8FA" stroke="#C5B6E6" strokeWidth="1.5" />
        <polygon points="36,50 108,24 180,50" fill="#B9A7E6" stroke="#8B7BEA" strokeWidth="1.5" />
        <rect x="96" y="78" width="24" height="32" rx="2" fill="#8B7BEA" />
        <rect x="58" y="62" width="18" height="14" rx="2" fill="#D5E9FA" />
        <rect x="140" y="62" width="18" height="14" rx="2" fill="#D5E9FA" />
        {/* Eco building right */}
        <rect x="184" y="58" width="68" height="52" rx="4" fill="#FFFFFF" stroke="#C5D9E8" strokeWidth="1.5" />
        <rect x="194" y="68" width="16" height="12" rx="2" fill="#BEE3F8" />
        <rect x="224" y="68" width="16" height="12" rx="2" fill="#BEE3F8" />
        {/* Ground path */}
        <rect x="0" y="108" width="280" height="32" fill="#DCEBD9" />
        {/* Three sorted recycling bins */}
        <g transform="translate(26, 86)">
          <rect x="0" y="6" width="19" height="24" rx="3" fill="#4BA3E3" />
          <rect x="-2" y="2" width="23" height="6" rx="2" fill="#3582BA" />
          <rect x="26" y="6" width="19" height="24" rx="3" fill="#2FA884" />
          <rect x="24" y="2" width="23" height="6" rx="2" fill="#218164" />
          <rect x="52" y="6" width="19" height="24" rx="3" fill="#E5A13B" />
          <rect x="50" y="2" width="23" height="6" rx="2" fill="#C68421" />
        </g>
        {/* Foliage */}
        <circle cx="24" cy="96" r="14" fill="#6EC29C" />
        <circle cx="258" cy="94" r="16" fill="#5CB68E" />
      </svg>
    );
  }

  return (
    <div className="relative flex h-32 w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-[#E2DAF4] bg-gradient-to-br from-[#EFEAF9] via-[#F9F0FA] to-[#FDECF3]">
      <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-[#F28AB2]/25 blur-xl" />
      <div className="absolute -left-6 -bottom-6 h-20 w-20 rounded-full bg-[#8B7BEA]/25 blur-xl" />
      <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#8B7BEA] to-[#F28AB2] text-white shadow-md">
        {slug.includes("conflict") ? (
          <Users className="h-6 w-6" />
        ) : slug.includes("interview") ? (
          <MessageSquare className="h-6 w-6" />
        ) : slug.includes("startup") ? (
          <TrendingUp className="h-6 w-6" />
        ) : slug.includes("crisis") ? (
          <ShieldAlert className="h-6 w-6" />
        ) : slug.includes("career") ? (
          <Compass className="h-6 w-6" />
        ) : (
          <Sparkles className="h-6 w-6" />
        )}
      </div>
      <p className="relative mt-2 text-[11px] font-bold tracking-wide text-[#4E387E]">
        100% Digital Simulation
      </p>
    </div>
  );
}

const DIM_ICON: Partial<Record<EvaluationDimension, React.ComponentType<{ className?: string }>>> = {
  "Problem Solving": Target,
  Collaboration: Users,
  Communication: MessageSquare,
  Creativity: Lightbulb,
  Leadership: Sparkles,
  "Critical Thinking": Compass,
  "Decision Quality": TrendingUp,
  Adaptability: Clock,
  Reflection: Sparkles,
};

/**
 * Right-column live Soft Skills Rubric indicator card matching Reference Image 1.
 */
export function LiveRubricCard({
  items,
  title = "Indikator Penilaian Soft Skills (Rubrik)",
  subtitle = "Skor dihitung secara independen per kompetensi",
}: {
  items: { dimension: EvaluationDimension; score: number; count?: number }[];
  title?: string;
  subtitle?: string;
}) {
  return (
    <div className="rounded-2xl border border-[#E2DAF4] bg-white p-4 shadow-[0_8px_24px_-10px_rgba(90,66,152,0.09)] space-y-3.5">
      <div>
        <h3 className="font-heading text-sm font-extrabold text-[#2E1A4D] leading-snug">{title}</h3>
        <p className="text-[11px] text-[#7A6A94] mt-0.5">{subtitle}</p>
      </div>
      <div className="space-y-3">
        {items.map((item) => {
          const Icon = DIM_ICON[item.dimension] ?? Sparkles;
          const pct = Math.max(0, Math.min(100, Math.round(item.score)));
          return (
            <div key={item.dimension} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="flex items-center gap-2 font-semibold text-[#3C2B5F] truncate">
                  <Icon className="h-3.5 w-3.5 text-[#7E6AE0] shrink-0" />
                  <span className="truncate">{item.dimension}</span>
                </span>
                <span className="font-heading font-extrabold text-[#321652] tabular-nums">
                  {pct}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#EFEAF9]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#8B7BEA] via-[#B984E3] to-[#F28AB2] transition-all duration-500 ease-out"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
