"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Box,
  Dice1,
  Dice2,
  Dice3,
  Dice4,
  Dice5,
  Dice6,
  Flag,
  Layers,
  LayoutGrid,
  Lightbulb,
  MessageSquare,
  ShieldAlert,
  Sparkles,
  Target,
  Trophy,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { BoardSkill } from "@/lib/data/board-cards";
import { Spinning3DDice } from "./Spinning3DDice";

export type VirtualSpaceKind = "start" | "surprise" | "finish" | BoardSkill;

export interface VirtualBoardSpace {
  index: number;
  label: string;
  shortLabel: string;
  kind: VirtualSpaceKind;
  row: number;
  col: number;
  bgClass: string;
  borderClass: string;
  textClass: string;
  dotColor: string;
}

export const VIRTUAL_BOARD_SPACES: VirtualBoardSpace[] = [
  { index: 0, label: "START", shortLabel: "START", kind: "start", row: 4, col: 0, bgClass: "bg-[#EAE4FA]", borderClass: "border-[#7E6AE0]", textClass: "text-[#321652]", dotColor: "#7E6AE0" },
  { index: 1, label: "Communication", shortLabel: "Comm.", kind: "communication", row: 4, col: 1, bgClass: "bg-[#E6F4FF]", borderClass: "border-[#7EB8EA]", textClass: "text-[#1E568A]", dotColor: "#7E6AE0" },
  { index: 2, label: "Collaboration", shortLabel: "Collab.", kind: "collaboration", row: 4, col: 2, bgClass: "bg-[#E8F8F2]", borderClass: "border-[#63C7A7]", textClass: "text-[#1B6C52]", dotColor: "#2FA884" },
  { index: 3, label: "Surprise Card", shortLabel: "Surprise", kind: "surprise", row: 4, col: 3, bgClass: "bg-[#FDECF0]", borderClass: "border-[#EC89A0]", textClass: "text-[#9C2F4C]", dotColor: "#DC5473" },
  { index: 4, label: "Problem Solving", shortLabel: "Problem", kind: "problem_solving", row: 4, col: 4, bgClass: "bg-[#EFEAF9]", borderClass: "border-[#A799EB]", textClass: "text-[#422A7A]", dotColor: "#8B7BEA" },
  { index: 5, label: "Leadership", shortLabel: "Leader", kind: "leadership", row: 3, col: 4, bgClass: "bg-[#FFF6E6]", borderClass: "border-[#E9BA6A]", textClass: "text-[#925E12]", dotColor: "#E5A13B" },
  { index: 6, label: "Creativity", shortLabel: "Create", kind: "creativity", row: 2, col: 4, bgClass: "bg-[#FDECF6]", borderClass: "border-[#EFA0CE]", textClass: "text-[#8E2B67]", dotColor: "#EC89B0" },
  { index: 7, label: "Surprise Card", shortLabel: "Surprise", kind: "surprise", row: 1, col: 4, bgClass: "bg-[#FDECF0]", borderClass: "border-[#EC89A0]", textClass: "text-[#9C2F4C]", dotColor: "#DC5473" },
  { index: 8, label: "Communication", shortLabel: "Comm.", kind: "communication", row: 0, col: 4, bgClass: "bg-[#E6F4FF]", borderClass: "border-[#7EB8EA]", textClass: "text-[#1E568A]", dotColor: "#7E6AE0" },
  { index: 9, label: "Problem Solving", shortLabel: "Problem", kind: "problem_solving", row: 0, col: 3, bgClass: "bg-[#EFEAF9]", borderClass: "border-[#A799EB]", textClass: "text-[#422A7A]", dotColor: "#8B7BEA" },
  { index: 10, label: "Collaboration", shortLabel: "Collab.", kind: "collaboration", row: 0, col: 2, bgClass: "bg-[#E8F8F2]", borderClass: "border-[#63C7A7]", textClass: "text-[#1B6C52]", dotColor: "#2FA884" },
  { index: 11, label: "Surprise Card", shortLabel: "Surprise", kind: "surprise", row: 0, col: 1, bgClass: "bg-[#FDECF0]", borderClass: "border-[#EC89A0]", textClass: "text-[#9C2F4C]", dotColor: "#DC5473" },
  { index: 12, label: "Leadership", shortLabel: "Leader", kind: "leadership", row: 0, col: 0, bgClass: "bg-[#FFF6E6]", borderClass: "border-[#E9BA6A]", textClass: "text-[#925E12]", dotColor: "#E5A13B" },
  { index: 13, label: "Creativity", shortLabel: "Create", kind: "creativity", row: 1, col: 0, bgClass: "bg-[#FDECF6]", borderClass: "border-[#EFA0CE]", textClass: "text-[#8E2B67]", dotColor: "#EC89B0" },
  { index: 14, label: "Communication", shortLabel: "Comm.", kind: "communication", row: 2, col: 0, bgClass: "bg-[#E6F4FF]", borderClass: "border-[#7EB8EA]", textClass: "text-[#1E568A]", dotColor: "#7E6AE0" },
  { index: 15, label: "Problem Solving", shortLabel: "Problem", kind: "problem_solving", row: 3, col: 0, bgClass: "bg-[#EFEAF9]", borderClass: "border-[#A799EB]", textClass: "text-[#422A7A]", dotColor: "#8B7BEA" },
];

export const FINISH_SPACE_INDEX = 16;

export interface BoardToken {
  teamId: string;
  teamName: string;
  position: number; // 0..16 (16 = center FINISH)
  color: string;
  isActive: boolean;
}

function SpaceIcon({ kind, className = "h-3.5 w-3.5" }: { kind: VirtualSpaceKind; className?: string }) {
  switch (kind) {
    case "start":
      return <Flag className={className} />;
    case "finish":
      return <Trophy className={className} />;
    case "surprise":
      return <ShieldAlert className={className} />;
    case "communication":
      return <MessageSquare className={className} />;
    case "collaboration":
      return <Users className={className} />;
    case "leadership":
      return <Sparkles className={className} />;
    case "problem_solving":
      return <Target className={className} />;
    case "creativity":
      return <Lightbulb className={className} />;
  }
}

export function DiceFaceIcon({ value, className = "h-7 w-7" }: { value: number; className?: string }) {
  switch (value) {
    case 1:
      return <Dice1 className={className} />;
    case 2:
      return <Dice2 className={className} />;
    case 3:
      return <Dice3 className={className} />;
    case 4:
      return <Dice4 className={className} />;
    case 5:
      return <Dice5 className={className} />;
    default:
      return <Dice6 className={className} />;
  }
}

function getTokenCenter(position: number, tokenIdx: number, totalAtSpace: number) {
  const offsetX = totalAtSpace > 1 ? (tokenIdx - (totalAtSpace - 1) / 2) * 3.8 : 0;
  const offsetY = totalAtSpace > 1 ? (tokenIdx - (totalAtSpace - 1) / 2) * 1.4 : 0;
  if (position >= FINISH_SPACE_INDEX) {
    return { left: `${50 + offsetX}%`, top: `${50 + offsetY}%` };
  }
  const space = VIRTUAL_BOARD_SPACES[Math.max(0, Math.min(15, position))];
  return {
    left: `${space.col * 20 + 10 + offsetX}%`,
    top: `${space.row * 20 + 10 + offsetY}%`,
  };
}

function isCornerSpace(sp: VirtualBoardSpace): boolean {
  return (sp.row === 0 || sp.row === 4) && (sp.col === 0 || sp.col === 4);
}

/** Determine inner-facing colored property header band edge like a Monopoly board */
function getBandEdgeClass(sp: VirtualBoardSpace): string {
  if (sp.row === 0) return "bottom-0 inset-x-0 h-[20%]";
  if (sp.row === 4) return "top-0 inset-x-0 h-[20%]";
  if (sp.col === 0) return "right-0 inset-y-0 w-[20%]";
  return "left-0 inset-y-0 w-[20%]";
}

function DioramaBackdropDecor() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Subtle sunlit lawn & pastel terrace blobs */}
      <div className="absolute -left-12 -top-12 h-44 w-44 rounded-full bg-[#C9EFE1]/45 blur-2xl" />
      <div className="absolute -right-12 -top-10 h-48 w-48 rounded-full bg-[#DFD4F8]/60 blur-2xl" />
      <div className="absolute -bottom-14 left-10 h-44 w-44 rounded-full bg-[#FAD6E5]/55 blur-2xl" />
      <div className="absolute -bottom-12 -right-8 h-48 w-48 rounded-full bg-[#D7CCF5]/55 blur-2xl" />

      {/* Top-Left Pastel Building Pedestal & Stairs */}
      <div className="hidden sm:block absolute left-4 top-14 opacity-90">
        <div className="relative h-14 w-16 rotate-[-18deg] rounded-xl border border-[#C8B9EE] bg-gradient-to-br from-[#EFEAF9] to-[#D4C7F5] shadow-[0_6px_0_#B8A5E8,0_14px_22px_-8px_rgba(90,66,152,0.28)]">
          <div className="mx-auto mt-2.5 h-5 w-8 rounded-md bg-gradient-to-b from-[#A799EB] to-[#7E6AE0] shadow-inner" />
          <div className="absolute -bottom-3 -right-5 h-7 w-7 rounded-lg border border-[#F5C0D6] bg-gradient-to-br from-[#FDECF3] to-[#F4B8D0] shadow-[0_4px_0_#EC89B0]" />
        </div>
      </div>

      {/* Top-Right Pastel Mint Tower */}
      <div className="hidden sm:block absolute right-5 top-14 opacity-90">
        <div className="relative h-14 w-16 rotate-[18deg] rounded-xl border border-[#9ADBC5] bg-gradient-to-br from-[#E8F7F2] to-[#BCEAD9] shadow-[0_6px_0_#8DD7BD,0_14px_22px_-8px_rgba(47,168,132,0.28)]">
          <div className="mx-auto mt-2.5 h-5 w-8 rounded-md bg-gradient-to-b from-[#2FA884] to-[#63C7A7] shadow-inner" />
          <div className="absolute -bottom-2 -left-4 h-6 w-6 rounded-lg border border-[#E2DAF4] bg-white shadow-[0_3px_0_#CFC3EE]" />
        </div>
      </div>

      {/* Bottom-Left Pastel Stepped Stairs & Pink Cube */}
      <div className="hidden sm:block absolute left-5 bottom-6 opacity-90">
        <div className="flex items-end gap-1.5 rotate-[14deg]">
          <div className="h-6 w-8 rounded-md border border-[#E2DAF4] bg-gradient-to-b from-white to-[#EFEAF9] shadow-[0_4px_0_#CFC3EE]" />
          <div className="h-9 w-8 rounded-md border border-[#F4C2D6] bg-gradient-to-b from-[#FDECF3] to-[#F8C9DC] shadow-[0_4px_0_#EC89B0]" />
          <div className="h-12 w-9 rounded-lg border border-[#C8B9EE] bg-gradient-to-b from-[#EFEAF9] to-[#D4C7F5] shadow-[0_5px_0_#A799EB]" />
        </div>
      </div>

      {/* Bottom-Right Pastel Mint & Lavender Terrace */}
      <div className="hidden sm:block absolute right-5 bottom-6 opacity-90">
        <div className="flex items-end gap-1.5 rotate-[-14deg]">
          <div className="h-11 w-9 rounded-lg border border-[#9ADBC5] bg-gradient-to-b from-[#E8F7F2] to-[#BCEAD9] shadow-[0_5px_0_#8DD7BD]" />
          <div className="h-8 w-8 rounded-md border border-[#E2DAF4] bg-gradient-to-b from-white to-[#EFEAF9] shadow-[0_4px_0_#CFC3EE]" />
          <div className="h-5 w-7 rounded-md border border-[#F3D19B] bg-gradient-to-b from-[#FFF6E6] to-[#F7DDA9] shadow-[0_3px_0_#E5A13B]" />
        </div>
      </div>
    </div>
  );
}

export function VirtualBoardTrack({
  tokens,
  activeMissionCode,
  diceValue,
  rolling,
  canRoll,
  rollCount = 0,
  isHopping = false,
  onRollDice,
  onDeckClick,
  onFinishClick,
}: {
  tokens: BoardToken[];
  activeMissionCode: string;
  diceValue: number;
  rolling: boolean;
  canRoll: boolean;
  rollCount?: number;
  isHopping?: boolean;
  onRollDice: () => void;
  onDeckClick: (deck: "scenario" | "challenge" | "surprise") => void;
  onFinishClick: () => void;
}) {
  const reducedMotion = useReducedMotion();
  const [isometric, setIsometric] = useState(true);
  const useIso = isometric && !reducedMotion;

  return (
    <div className="space-y-4">
      {/* ISOMETRIC 3D DIORAMA ARENA */}
      <div className="relative mx-auto w-full overflow-hidden rounded-[2rem] border-2 border-[#DDD2F5] bg-gradient-to-br from-[#EAE2FA] via-[#F5F0FC] to-[#FCECF4] shadow-[0_22px_52px_-20px_rgba(90,66,152,0.28)]">
        <DioramaBackdropDecor />

        {/* Top Diorama HUD Bar */}
        <div className="relative z-30 flex flex-wrap items-center justify-between gap-2 px-4 pt-3.5 sm:px-5 sm:pt-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#DCD2F2] bg-white/88 px-3 py-1.5 text-[11px] font-bold text-[#321652] shadow-xs backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-[#2FA884]" />
            <span>Misi Aktif:</span>
            <span className="font-mono font-extrabold text-[#7E6AE0]">{activeMissionCode}</span>
          </div>

          <button
            type="button"
            onClick={() => setIsometric((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DCD2F2] bg-white/92 px-3 py-1.5 text-[11px] font-extrabold text-[#321652] shadow-xs backdrop-blur-md transition-all hover:border-[#A799EB] hover:bg-[#EFEAF9] cursor-pointer"
          >
            {isometric ? (
              <>
                <LayoutGrid className="h-3.5 w-3.5 text-[#7E6AE0]" />
                <span>2D Datar</span>
              </>
            ) : (
              <>
                <Box className="h-3.5 w-3.5 text-[#EC89B0]" />
                <span>3D Isometrik</span>
              </>
            )}
          </button>
        </div>

        {/* Perspective Stage Holding the Board Slab */}
        <div
          className={cn(
            "relative flex w-full items-center justify-center px-2 transition-all duration-500",
            useIso
              ? "h-[315px] sm:h-[455px] md:h-[510px]"
              : "h-[315px] sm:h-[465px] md:h-[525px]"
          )}
          style={{ perspective: "1300px" }}
        >
          {/* Floating Center-Stage 3D Dice Toss Overlay while rolling */}
          <AnimatePresence>
            {rolling && (
              <motion.div
                initial={{ opacity: 0, scale: 0.72, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.85, y: -8 }}
                transition={{ duration: 0.25 }}
                className="pointer-events-none absolute inset-0 z-40 flex flex-col items-center justify-center gap-3"
              >
                <div className="rounded-3xl border border-white/80 bg-white/75 p-4 shadow-[0_24px_60px_-14px_rgba(50,22,82,0.38)] backdrop-blur-md">
                  <Spinning3DDice
                    value={diceValue}
                    rolling={rolling}
                    rollCount={rollCount}
                    size={76}
                    showImpactBurst
                  />
                </div>
                <span className="rounded-full border border-[#DCD2F2] bg-white/95 px-4 py-1 font-heading text-xs font-extrabold text-[#321652] shadow-md">
                  Mengocok dadu...
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* 3D Isometric / 2D Flat Board Slab */}
          <motion.div
            animate={
              useIso
                ? { rotateX: 50, rotateZ: -42, scale: 1 }
                : { rotateX: 0, rotateZ: 0, scale: 0.94 }
            }
            transition={{ type: "spring", stiffness: 120, damping: 20 }}
            style={{
              transformStyle: "preserve-3d",
              boxShadow: useIso
                ? "0 6px 0 #C5B4EE, 0 12px 0 #AE99E2, 0 18px 0 #957CD6, 0 38px 64px -10px rgba(50,22,82,0.38)"
                : "0 6px 0 #D8CBF5, 0 18px 36px -14px rgba(50,22,82,0.22)",
            }}
            className="relative h-[242px] w-[242px] sm:h-[400px] sm:w-[400px] md:h-[460px] md:w-[460px] rounded-[1.5rem] sm:rounded-[2rem] border-2 sm:border-[3px] border-[#FFFFFF] bg-gradient-to-br from-[#F7F3FC] via-[#FFFFFF] to-[#FDF2F7] p-1.5 sm:p-2.5"
          >
            {/* 5×5 Grid of Perimeter Spaces + 3×3 Courtyard */}
            <div className="relative grid h-full w-full grid-cols-5 grid-rows-5 gap-1 sm:gap-1.5">
              {VIRTUAL_BOARD_SPACES.map((sp) => {
                const occupied = tokens.filter((t) => t.position === sp.index);
                const isHighlighted = occupied.some((t) => t.isActive);
                const corner = isCornerSpace(sp);

                return (
                  <div
                    key={sp.index}
                    style={{ gridRowStart: sp.row + 1, gridColumnStart: sp.col + 1 }}
                    className={cn(
                      "relative flex flex-col items-center justify-center overflow-hidden rounded-lg sm:rounded-xl border text-center transition-all",
                      corner
                        ? "border-[#D0C0F2] bg-gradient-to-br from-[#F7F2FE] via-white to-[#FDF1F7]"
                        : "border-[#DCD2F2] bg-gradient-to-b from-white to-[#F7F3FC]",
                      isHighlighted &&
                        "z-10 ring-2 sm:ring-[3px] ring-[#FFD166] shadow-[0_0_16px_rgba(126,106,224,0.45)]"
                    )}
                  >
                    {/* Inner-facing Monopoly property color header band */}
                    {!corner && (
                      <span
                        aria-hidden="true"
                        className={cn("absolute", getBandEdgeClass(sp))}
                        style={{
                          background: `linear-gradient(135deg, ${sp.dotColor} 0%, ${sp.dotColor}CC 100%)`,
                        }}
                      />
                    )}

                    {/* Index tiny label */}
                    <span className="absolute left-1 top-0.5 hidden text-[7px] font-extrabold text-[#6C5D85]/70 sm:block">
                      {sp.index}
                    </span>

                    {/* Space Icon + Label */}
                    <div
                      className={cn(
                        "relative z-10 flex flex-col items-center justify-center px-0.5",
                        !corner && sp.row === 0 && "-translate-y-1 sm:-translate-y-1.5",
                        !corner && sp.row === 4 && "translate-y-1 sm:translate-y-1.5",
                        !corner && sp.col === 0 && "-translate-x-1 sm:-translate-x-1.5",
                        !corner && sp.col === 4 && "translate-x-1 sm:translate-x-1.5"
                      )}
                    >
                      <div
                        className={cn(
                          "flex items-center justify-center rounded-md sm:rounded-lg shadow-2xs",
                          corner
                            ? "h-5 w-5 sm:h-8 sm:w-8 text-white"
                            : "h-4 w-4 sm:h-6 sm:w-6 bg-white/95"
                        )}
                        style={{
                          backgroundColor: corner ? sp.dotColor : undefined,
                          color: corner ? "#FFFFFF" : sp.dotColor,
                        }}
                      >
                        <SpaceIcon kind={sp.kind} className="h-2.5 w-2.5 sm:h-3.5 sm:w-3.5" />
                      </div>
                      <span
                        className={cn(
                          "mt-0.5 hidden font-heading text-[7px] font-extrabold leading-none sm:block md:text-[8.5px]",
                          corner ? "text-[#2E1A4D]" : "text-[#422A7A]"
                        )}
                      >
                        {sp.shortLabel}
                      </span>
                    </div>
                  </div>
                );
              })}

              {/* 3×3 INNER COURTYARD — Monopoly-inspired pastel diorama */}
              <div className="relative col-start-2 col-span-3 row-start-2 row-span-3 overflow-hidden rounded-xl sm:rounded-2xl border-2 border-[#E2DAF4] bg-gradient-to-br from-[#EAF8F2] via-[#F2EEFC] to-[#FDECF5] shadow-inner">
                {/* Subtle courtyard grass/tile pattern dots */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-35"
                  style={{
                    backgroundImage:
                      "radial-gradient(#B9A8E8 0.85px, transparent 0.85px)",
                    backgroundSize: "14px 14px",
                  }}
                />

                {/* North Semicircular Alcove — Scenario Vault Chest */}
                <div className="absolute inset-x-0 top-0 flex h-[34%] flex-col items-center justify-end overflow-hidden rounded-b-[999px] border-b-[3px] sm:border-b-4 border-[#CFC0F2] bg-gradient-to-b from-[#E7E0FA] to-[#F2ECFD] pb-1.5 sm:pb-2.5">
                  <button
                    type="button"
                    onClick={() => onDeckClick("scenario")}
                    title="Buka Scenario Cards"
                    className="group relative flex flex-col items-center rounded-lg sm:rounded-xl border border-[#8DD7BD] bg-gradient-to-b from-[#E8F7F2] via-white to-[#CDEFE2] px-2.5 py-1 sm:px-4 sm:py-2 shadow-[0_3px_0_#79CEB0,0_8px_14px_-6px_rgba(47,168,132,0.45)] transition-transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
                  >
                    <div className="flex items-center gap-1 text-[#1D7A5E]">
                      <Layers className="h-3 w-3 sm:h-4 sm:w-4" />
                      <span className="font-heading text-[7px] sm:text-[10px] font-extrabold tracking-wide">
                        SCENARIO
                      </span>
                    </div>
                    <span className="hidden font-mono text-[8px] font-bold text-[#2FA884] sm:block">
                      {activeMissionCode}
                    </span>
                  </button>
                </div>

                {/* Center Glossy SKILLORA Banner Plaque (FINISH / LEVEL UP!) */}
                <div className="absolute inset-x-2 sm:inset-x-4 top-1/2 -translate-y-1/2 z-10 flex flex-col items-center gap-1 sm:gap-1.5">
                  <button
                    type="button"
                    onClick={onFinishClick}
                    title="FINISH / LEVEL UP! — Final Evaluation"
                    className="group relative w-full rounded-lg sm:rounded-xl border-2 border-white bg-gradient-to-r from-[#7E6AE0] via-[#9E7DE3] to-[#EC89B0] px-2 py-1.5 sm:px-4 sm:py-2.5 text-white shadow-[0_4px_0_#5941AE,0_12px_22px_-8px_rgba(126,106,224,0.65)] transition-transform hover:scale-[1.03] active:scale-95 cursor-pointer"
                  >
                    <p className="font-heading text-[11px] sm:text-xl md:text-2xl font-extrabold uppercase tracking-[0.14em] leading-none drop-shadow-xs">
                      SKILLORA
                    </p>
                    <p className="mt-0.5 hidden items-center justify-center gap-1 text-[8px] sm:inline-flex font-bold tracking-wider text-white/95">
                      <Trophy className="h-2.5 w-2.5 text-[#FFD166]" /> LEVEL UP!
                    </p>
                  </button>

                  {/* Compact Challenge Deck Pill */}
                  <button
                    type="button"
                    onClick={() => onDeckClick("challenge")}
                    title="Ambil Challenge Card"
                    className="hidden sm:inline-flex items-center gap-1 rounded-full border border-[#B9A7EB] bg-white/95 px-2.5 py-0.5 text-[9px] font-extrabold text-[#321652] shadow-[0_2px_0_#CFC2F2] transition-transform hover:-translate-y-0.5 cursor-pointer"
                  >
                    <Target className="h-2.5 w-2.5 text-[#7E6AE0]" /> Challenge · 5 Skills
                  </button>
                </div>

                {/* South Semicircular Alcove — Stacked Surprise Card (?) */}
                <div className="absolute inset-x-0 bottom-0 flex h-[34%] flex-col items-center justify-start overflow-hidden rounded-t-[999px] border-t-[3px] sm:border-t-4 border-[#F2B2C9] bg-gradient-to-t from-[#FDE8F1] to-[#FFF4F8] pt-1.5 sm:pt-2.5">
                  <button
                    type="button"
                    onClick={() => onDeckClick("surprise")}
                    title="Buka Surprise Card"
                    className="group relative flex flex-col items-center rounded-lg sm:rounded-xl border-2 border-white bg-gradient-to-b from-[#EC89B0] to-[#F29C8E] px-3 py-1 sm:px-5 sm:py-2 text-white shadow-[0_3px_0_#D16B8A,0_6px_0_#F7CEC8,0_10px_14px_-6px_rgba(220,84,115,0.45)] transition-transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
                  >
                    <span className="font-heading text-xs sm:text-base font-extrabold leading-none">
                      ?
                    </span>
                    <span className="hidden text-[8px] font-extrabold tracking-wider sm:block">
                      SURPRISE
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* STANDING 3D PAWN TOKENS LAYER */}
            <div className="pointer-events-none absolute inset-1.5 sm:inset-2.5">
              {tokens.map((token) => {
                const sameSpace = tokens.filter((t) => t.position === token.position);
                const idxAtSpace = sameSpace.findIndex((t) => t.teamId === token.teamId);
                const coords = getTokenCenter(token.position, idxAtSpace, sameSpace.length);

                return (
                  <motion.div
                    key={token.teamId}
                    animate={{ left: coords.left, top: coords.top }}
                    transition={{ type: "spring", stiffness: 260, damping: 22 }}
                    style={{
                      transformStyle: "preserve-3d",
                    }}
                    className="absolute z-20 -translate-x-1/2 -translate-y-1/2"
                    title={token.teamName}
                  >
                    {/* Counter-rotate upright in 3D isometric mode */}
                    <motion.div
                      animate={
                        useIso
                          ? { rotateZ: 42, rotateX: -48, y: isHopping && token.isActive ? -10 : -8 }
                          : { rotateZ: 0, rotateX: 0, y: isHopping && token.isActive ? -8 : 0 }
                      }
                      transition={{ type: "spring", stiffness: 220, damping: 18 }}
                      className="flex flex-col items-center"
                    >
                      {/* Pawn body: hop arc on position change */}
                      <motion.div
                        key={`${token.teamId}-pos-${token.position}`}
                        initial={!reducedMotion ? { y: -14, scale: 1.1 } : false}
                        animate={{ y: 0, scale: token.isActive ? 1.12 : 1 }}
                        transition={{ type: "spring", stiffness: 320, damping: 16 }}
                        className="relative flex flex-col items-center"
                      >
                        {/* Glossy Spherical Head */}
                        <div
                          className={cn(
                            "flex h-5 w-5 sm:h-7 sm:w-7 items-center justify-center rounded-full border-2 border-white text-[8px] sm:text-[10px] font-extrabold text-white shadow-md",
                            token.isActive && "ring-2 sm:ring-[3px] ring-[#FFD166]"
                          )}
                          style={{
                            background: `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.55) 0%, ${token.color} 45%, ${token.color} 100%)`,
                          }}
                        >
                          {token.teamName.replace(/^Tim\s+/i, "").slice(0, 1).toUpperCase()}
                        </div>
                        {/* Tapered Pedestal Collar */}
                        <div
                          className="-mt-1 h-2 w-3.5 sm:h-2.5 sm:w-5 rounded-b-full border border-white/80 shadow-xs"
                          style={{ backgroundColor: token.color }}
                        />
                      </motion.div>
                      {/* Ground Contact Shadow */}
                      <div
                        aria-hidden="true"
                        className="-mt-0.5 h-1.5 w-4 sm:h-2 sm:w-6 rounded-full bg-[#321652]/30 blur-[1px]"
                      />
                    </motion.div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>

      {/* CLEAN UPRIGHT DICE CONTROL DOCK & QUICK DECK BAR */}
      <div className="rounded-2xl border border-[#DDD2F5] bg-white/95 p-3.5 sm:p-4 shadow-[0_12px_30px_-14px_rgba(90,66,152,0.18)] backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Interactive 3D Cube Die + Status */}
          <div className="flex items-center gap-3">
            <Spinning3DDice
              value={diceValue}
              rolling={rolling}
              rollCount={rollCount}
              size={52}
              disabled={!canRoll || rolling || isHopping}
              onClick={onRollDice}
              showImpactBurst={rollCount > 0}
            />
            <div className="leading-tight">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#7A6A94]">
                Dadu 3D Interaktif
              </p>
              <p className="font-heading text-base font-extrabold text-[#2E1A4D]">
                {rolling
                  ? "Mengocok..."
                  : isHopping
                  ? `Melangkah +${diceValue}`
                  : `Angka ${diceValue}`}
              </p>
              <p className="text-[11px] text-[#6C5D85]">
                Klik dadu atau tombol Roll Dice
              </p>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!canRoll || rolling || isHopping}
              onClick={onRollDice}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#7E6AE0] via-[#9175E2] to-[#EC89B0] px-5 py-2.5 text-sm font-extrabold text-white shadow-[0_10px_22px_-8px_rgba(126,106,224,0.55)] transition-all hover:-translate-y-[1px] hover:brightness-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-55 cursor-pointer"
            >
              <Sparkles className={cn("h-4 w-4", rolling && "animate-spin")} />
              {rolling ? "Rolling..." : isHopping ? "Moving..." : "Roll Dice"}
            </button>
            <button
              type="button"
              onClick={onFinishClick}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCD2F2] bg-[#EFEAF9] px-3.5 py-2.5 text-xs font-extrabold text-[#321652] transition-colors hover:bg-[#E4DCF6] cursor-pointer"
            >
              <Trophy className="h-3.5 w-3.5 text-[#E5A13B]" />
              Finish
            </button>
          </div>
        </div>

        {/* Quick Deck Pills */}
        <div className="mt-3 grid grid-cols-3 gap-2 border-t border-[#F2EDF9] pt-3">
          <button
            type="button"
            onClick={() => onDeckClick("scenario")}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-[#8DD7BD] bg-[#E8F7F2] px-2.5 py-2 text-[11px] font-extrabold text-[#1D7A5E] transition-all hover:-translate-y-[1px] hover:bg-[#DCF3EA] cursor-pointer"
          >
            <Layers className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{activeMissionCode}</span>
          </button>
          <button
            type="button"
            onClick={() => onDeckClick("challenge")}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-[#B9A7EB] bg-[#EFEAF9] px-2.5 py-2 text-[11px] font-extrabold text-[#321652] transition-all hover:-translate-y-[1px] hover:bg-[#E5DCF8] cursor-pointer"
          >
            <Target className="h-3.5 w-3.5 shrink-0 text-[#7E6AE0]" />
            <span className="truncate">Challenge</span>
          </button>
          <button
            type="button"
            onClick={() => onDeckClick("surprise")}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-[#F2B2C9] bg-[#FDECF3] px-2.5 py-2 text-[11px] font-extrabold text-[#9C2F4C] transition-all hover:-translate-y-[1px] hover:bg-[#FBDCE8] cursor-pointer"
          >
            <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-[#DC5473]" />
            <span className="truncate">Surprise</span>
          </button>
        </div>
      </div>
    </div>
  );
}
