"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Camera,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock,
  LayoutGrid,
  ShieldAlert,
  Sparkles,
  Trophy,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label, Textarea } from "@/components/ui/form-controls";
import { InAppQrScannerModal } from "@/components/board/QrTools";
import {
  FINISH_SPACE_INDEX,
  VIRTUAL_BOARD_SPACES,
  VirtualBoardTrack,
  type BoardToken,
} from "@/components/board/VirtualBoardTrack";
import {
  BOARD_SKILL_LABELS,
  CHALLENGE_CARDS,
  SCENARIO_CARDS,
  SURPRISE_CARDS,
  findBoardCardByCode,
  formatRupiah,
  renderCardTemplate,
  type BoardSkill,
  type ChallengeCard,
  type ScenarioCard,
  type SurpriseCard,
  type TeamSubmission,
} from "@/lib/data/board-cards";
import { useHybridBoardStore } from "@/lib/store/hybrid-board-store";
import { evaluateWrittenReasoning } from "@/lib/evaluation/engine";

interface LocalBoardTeam {
  teamId: string;
  teamName: string;
  members: string[];
  color: string;
  position: number;
  budget: number;
  xp: number;
  skillScores: Record<BoardSkill, number>;
  skillCounts: Record<BoardSkill, number>;
}

const DEFAULT_TEAMS: LocalBoardTeam[] = [
  {
    teamId: "team-garuda",
    teamName: "Tim Garuda",
    members: ["Budi", "Siti", "Rian"],
    color: "#3B82F6", // Blue token
    position: 0,
    budget: 500_000,
    xp: 120,
    skillScores: { communication: 80, collaboration: 84, leadership: 76, problem_solving: 82, creativity: 74 },
    skillCounts: { communication: 1, collaboration: 1, leadership: 1, problem_solving: 1, creativity: 1 },
  },
  {
    teamId: "team-rajawali",
    teamName: "Tim Rajawali",
    members: ["Nadia", "Rafi", "Dina"],
    color: "#2FA884", // Green token
    position: 1,
    budget: 500_000,
    xp: 105,
    skillScores: { communication: 74, collaboration: 78, leadership: 80, problem_solving: 76, creativity: 72 },
    skillCounts: { communication: 1, collaboration: 1, leadership: 1, problem_solving: 1, creativity: 1 },
  },
  {
    teamId: "team-elang",
    teamName: "Tim Elang",
    members: ["Alya", "Fajar", "Tari"],
    color: "#DC5473", // Coral-Red token
    position: 2,
    budget: 500_000,
    xp: 90,
    skillScores: { communication: 76, collaboration: 70, leadership: 68, problem_solving: 74, creativity: 78 },
    skillCounts: { communication: 1, collaboration: 1, leadership: 1, problem_solving: 1, creativity: 1 },
  },
];

function fmtClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export default function VirtualBoardGamePage() {
  const params = useParams<{ sessionCode: string }>();
  const router = useRouter();
  const sessionCode = String(params.sessionCode || "SKL-402").toUpperCase();
  const hybridStore = useHybridBoardStore();

  const [teams, setTeams] = useState<LocalBoardTeam[]>(DEFAULT_TEAMS);
  const [activeTeamIndex, setActiveTeamIndex] = useState(0);
  const [activeMission, setActiveMission] = useState<ScenarioCard>(SCENARIO_CARDS[0]);
  const [masterSeconds, setMasterSeconds] = useState(1800); // 30:00
  const [diceValue, setDiceValue] = useState(3);
  const [rolling, setRolling] = useState(false);
  const [rollCount, setRollCount] = useState(0);
  const [isHopping, setIsHopping] = useState(false);
  const hopTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    return () => {
      hopTimersRef.current.forEach((id) => clearTimeout(id));
      hopTimersRef.current = [];
    };
  }, []);

  // Active Challenge / Card panel state
  const [activePanelType, setActivePanelType] = useState<"challenge" | "surprise" | "scenario">("challenge");
  const [activeChallenge, setActiveChallenge] = useState<ChallengeCard>(CHALLENGE_CARDS[0]);
  const [activeSurprise, setActiveSurprise] = useState<SurpriseCard | null>(null);
  const [challengeTimer, setChallengeTimer] = useState(CHALLENGE_CARDS[0].durationSeconds);
  const [cardOpenedAt, setCardOpenedAt] = useState<string>(() => new Date().toISOString());

  // Worksheet inputs
  const [rootCause, setRootCause] = useState("");
  const [solution, setSolution] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<"board" | "challenge" | "teams">("board");
  // Full-width board mode by default: right worksheet drawer starts collapsed!
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [cardPopupOpen, setCardPopupOpen] = useState(false);
  const [landedSpaceLabel, setLandedSpaceLabel] = useState<string>("");

  const activeTeam = teams[activeTeamIndex] ?? teams[0];

  // Hydrate initial mission & team scores from backend session if available
  useEffect(() => {
    fetch(`/api/hybrid/sessions?code=${encodeURIComponent(sessionCode)}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data?.session) return;
        const sc = SCENARIO_CARDS.find((c) => c.id === data.session.defaultScenarioId) ?? SCENARIO_CARDS[0];
        setActiveMission(sc);
        setMasterSeconds(data.session.masterRemainingSeconds || 1800);
        if (Array.isArray(data.session.teams) && data.session.teams.length > 0) {
          const colors = ["#3B82F6", "#2FA884", "#DC5473", "#7E6AE0"];
          setTeams(
            data.session.teams.map((t: { teamId: string; teamName: string; members: { name: string }[]; remainingBudget: number; points: number; skillScores: Record<BoardSkill, number>; skillCounts: Record<BoardSkill, number> }, idx: number) => ({
              teamId: t.teamId,
              teamName: t.teamName,
              members: (t.members ?? []).map((m) => m.name),
              color: colors[idx % colors.length],
              position: idx % 3,
              budget: t.remainingBudget ?? sc.initialBudget,
              xp: t.points ?? 100,
              skillScores: t.skillScores ?? DEFAULT_TEAMS[0].skillScores,
              skillCounts: t.skillCounts ?? DEFAULT_TEAMS[0].skillCounts,
            }))
          );
        }
      })
      .catch(() => {});
  }, [sessionCode]);

  // Master Timer tick
  useEffect(() => {
    const t = setInterval(() => {
      setMasterSeconds((prev) => (prev > 0 ? prev - 1 : 0));
      setChallengeTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, []);

  const leaderboard = useMemo(
    () => [...teams].sort((a, b) => b.xp - a.xp),
    [teams]
  );

  const tokens: BoardToken[] = useMemo(
    () =>
      teams.map((t, idx) => ({
        teamId: t.teamId,
        teamName: t.teamName,
        position: t.position,
        color: t.color,
        isActive: idx === activeTeamIndex,
      })),
    [teams, activeTeamIndex]
  );

  function openChallengeForSkill(skill: BoardSkill) {
    const pool = CHALLENGE_CARDS.filter((c) => c.skill === skill);
    const chosen = pool[Math.floor(Math.random() * pool.length)] ?? CHALLENGE_CARDS[0];
    setActiveChallenge(chosen);
    setActiveSurprise(null);
    setActivePanelType("challenge");
    setChallengeTimer(chosen.durationSeconds);
    setCardOpenedAt(new Date().toISOString());
  }

  function applySurpriseForActiveTeam(card: SurpriseCard) {
    setActiveSurprise(card);
    setActivePanelType("surprise");
    setCardOpenedAt(new Date().toISOString());
    setTeams((prev) =>
      prev.map((t, idx) => {
        if (idx !== activeTeamIndex) return t;
        let nextBudget = t.budget;
        if (typeof card.budgetPercentDelta === "number") {
          nextBudget = Math.max(0, Math.round(nextBudget * (1 + card.budgetPercentDelta / 100)));
        }
        nextBudget = Math.max(0, nextBudget + card.budgetDelta);
        return { ...t, budget: nextBudget, xp: t.xp + card.adaptationBonusPoints };
      })
    );
    toast.warning(`SURPRISE CARD: ${card.title} (+${card.adaptationBonusPoints} XP Adaptasi)`);
  }

  function handleRollDice() {
    if (rolling || isHopping) return;
    hopTimersRef.current.forEach((id) => clearTimeout(id));
    hopTimersRef.current = [];

    setRolling(true);
    const rolled = Math.floor(Math.random() * 6) + 1;
    setDiceValue(rolled);
    setRollCount((c) => c + 1);

    const startPos = activeTeam.position;
    const teamIdx = activeTeamIndex;
    const teamName = activeTeam.teamName;
    const targetPos = Math.min(FINISH_SPACE_INDEX, startPos + rolled);
    const stepsToMove = Math.max(0, targetPos - startPos);

    // Wait for 3D dice spin & bounce to finish (~950ms), then hop tile-by-tile
    const startHopTimer = setTimeout(() => {
      setRolling(false);
      if (stepsToMove === 0) return;
      setIsHopping(true);

      for (let step = 1; step <= stepsToMove; step++) {
        const nextPos = startPos + step;
        const stepTimer = setTimeout(() => {
          setTeams((prev) =>
            prev.map((t, idx) => (idx === teamIdx ? { ...t, position: nextPos } : t))
          );

          if (step === stepsToMove) {
            setIsHopping(false);
            if (nextPos >= FINISH_SPACE_INDEX) {
              toast.success(`🎉 ${teamName} mencapai FINISH / LEVEL UP!`);
              handleGoToFinalEvaluation();
              return;
            }

            const landed = VIRTUAL_BOARD_SPACES[nextPos];
            setLandedSpaceLabel(`Petak #${landed.index} • ${landed.label}`);
            toast.info(
              `${teamName} mendapat angka ${rolled} → Petak #${landed.index} (${landed.label})`
            );

            if (landed.kind === "surprise") {
              const sCard = SURPRISE_CARDS[Math.floor(Math.random() * SURPRISE_CARDS.length)];
              applySurpriseForActiveTeam(sCard);
              setCardPopupOpen(true);
            } else if (landed.kind !== "start" && landed.kind !== "finish") {
              openChallengeForSkill(landed.kind);
              setCardPopupOpen(true);
            }
          }
        }, step * 175);
        hopTimersRef.current.push(stepTimer);
      }
    }, 950);

    hopTimersRef.current.push(startHopTimer);
  }

  function handleDeckClick(deck: "scenario" | "challenge" | "surprise") {
    if (deck === "scenario") {
      setActivePanelType("scenario");
      setLandedSpaceLabel("Tumpukan Scenario Cards");
      setCardOpenedAt(new Date().toISOString());
      setCardPopupOpen(true);
    } else if (deck === "challenge") {
      const next = CHALLENGE_CARDS[Math.floor(Math.random() * CHALLENGE_CARDS.length)];
      setActiveChallenge(next);
      setActivePanelType("challenge");
      setChallengeTimer(next.durationSeconds);
      setLandedSpaceLabel(`Tumpukan Challenge Cards`);
      setCardOpenedAt(new Date().toISOString());
      setCardPopupOpen(true);
    } else {
      const sCard = SURPRISE_CARDS[Math.floor(Math.random() * SURPRISE_CARDS.length)];
      setLandedSpaceLabel("Tumpukan Surprise Cards");
      applySurpriseForActiveTeam(sCard);
      setCardPopupOpen(true);
    }
  }

  function handleQrDetected(raw: string) {
    const code = raw.includes("id=") ? raw.split("id=")[1]?.split("&")[0] ?? raw : raw;
    const found = findBoardCardByCode(code);
    if (!found) {
      toast.error(`Kode kartu "${raw}" tidak dikenali.`);
      return;
    }
    setLandedSpaceLabel("Mode Hybrid • Scan QR");
    if (found.type === "scenario") {
      setActiveMission(found.card);
      setActivePanelType("scenario");
      setCardPopupOpen(true);
      toast.success(`Misi aktif diperbarui: ${found.card.title}`);
    } else if (found.type === "challenge") {
      setActiveChallenge(found.card);
      setActivePanelType("challenge");
      setChallengeTimer(found.card.durationSeconds);
      setCardOpenedAt(new Date().toISOString());
      setCardPopupOpen(true);
      toast.success(`Challenge Card dibuka: ${found.card.code}`);
    } else {
      applySurpriseForActiveTeam(found.card);
      setCardPopupOpen(true);
    }
  }

  async function handleSubmitTurn() {
    if (activePanelType === "challenge") {
      if (`${rootCause} ${solution}`.trim().split(/\s+/).filter(Boolean).length < 3) {
        toast.error("Isi Akar Masalah dan Opsi Solusi & Mitigasi sebelum lanjut turn.");
        return;
      }
    }
    setSubmitting(true);
    try {
      const now = new Date().toISOString();
      const durationSeconds = Math.max(
        1,
        Math.round((new Date(now).getTime() - new Date(cardOpenedAt).getTime()) / 1000)
      );
      const isAnomaly = durationSeconds < 60;
      const evalRes = evaluateWrittenReasoning([rootCause, solution]);
      const earnedXp = activePanelType === "challenge" ? Math.round(25 + evalRes.average * 0.35) : 15;

      // Update active team XP & competency scores independently
      setTeams((prev) =>
        prev.map((t, idx) => {
          if (idx !== activeTeamIndex) return t;
          const nextScores = { ...t.skillScores };
          const nextCounts = { ...t.skillCounts };
          if (activePanelType === "challenge") {
            const sk = activeChallenge.skill;
            const c = nextCounts[sk] ?? 0;
            nextScores[sk] = Math.round(((nextScores[sk] ?? 0) * c + evalRes.average) / (c + 1));
            nextCounts[sk] = c + 1;
          }
          return { ...t, xp: t.xp + earnedXp, skillScores: nextScores, skillCounts: nextCounts };
        })
      );

      // Sync to real-time facilitator dashboard
      if (activePanelType === "challenge") {
        const submission: TeamSubmission = {
          teamId: activeTeam.teamId,
          teamName: activeTeam.teamName,
          cardCode: activeChallenge.code,
          skill: activeChallenge.skill,
          scannedAt: cardOpenedAt,
          submittedAt: now,
          durationSeconds,
          isAnomaly,
          answer: {
            rootCause: rootCause.trim(),
            solution: solution.trim(),
            estimatedBudget: Math.min(activeTeam.budget, 150_000),
          },
        };

        await fetch("/api/hybrid/sessions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "submit_answer",
            sessionCode,
            submission,
          }),
        }).catch(() => {});
      }

      toast.success(`${activeTeam.teamName} +${earnedXp} XP! Giliran berpindah ke tim berikutnya.`);
      setRootCause("");
      setSolution("");
      setActiveTeamIndex((prev) => (prev + 1) % teams.length);
      setDrawerOpen(false);
      setMobileTab("board");
    } finally {
      setSubmitting(false);
    }
  }

  function handleGoToFinalEvaluation() {
    hybridStore.setTeamSetup({
      sessionCode,
      teamId: activeTeam.teamId,
      teamName: activeTeam.teamName,
      members: activeTeam.members.map((name, i) => ({ name, role: i === 0 ? "Leader" : "Anggota" })),
    });
    hybridStore.setActiveMission(activeMission);
    hybridStore.syncFromServerTeam({
      points: activeTeam.xp,
      remainingBudget: activeTeam.budget,
      skillScores: activeTeam.skillScores,
      skillCounts: activeTeam.skillCounts,
      submissions: hybridStore.submissions,
    });
    router.push("/board/final-evaluation");
  }

  const currentSpace =
    activeTeam.position >= FINISH_SPACE_INDEX
      ? { label: "FINISH / LEVEL UP!" }
      : VIRTUAL_BOARD_SPACES[activeTeam.position];

  return (
    <div className="min-h-screen flex flex-col">
      {/* 1. HEADER ATAS: LIVE MISSION BAR */}
      <header className="sticky top-0 z-30 border-b border-[#DCD2F2] bg-white/95 backdrop-blur-md shadow-xs">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <BrandLogo compact href="/games" />
            <div className="hidden sm:block border-l border-[#E2DAF4] pl-3 min-w-0">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#7E6AE0]">
                SKILLORA — Learn. Play. Develop.
              </p>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="font-mono text-[10px] font-extrabold">
                  {sessionCode}
                </Badge>
                <span className="font-heading text-sm font-extrabold text-[#2E1A4D] truncate">
                  {activeMission.title}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="flex items-center gap-1.5 rounded-full border border-[#DCD2F2] bg-[#F7F4FC] px-3 py-1.5">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: activeTeam.color }} />
              <span className="font-extrabold text-[#2E1A4D]">{activeTeam.teamName}</span>
              <span className="hidden md:inline text-[#6C5D85]">
                ({activeTeam.members.join(", ")})
              </span>
            </div>
            <div className="flex items-center gap-1.5 rounded-full border border-[#C6EADE] bg-[#EFFBF6] px-3 py-1.5 font-bold text-[#1D7A5E]">
              <Wallet className="h-3.5 w-3.5" /> {formatRupiah(activeTeam.budget)}
            </div>
            <div className="flex items-center gap-1.5 rounded-full border border-[#E2DAF4] bg-[#EFEAF9] px-3 py-1.5 font-bold text-[#321652]">
              <Trophy className="h-3.5 w-3.5 text-[#E5A13B]" /> {activeTeam.xp} XP
            </div>
            <div className="flex items-center gap-1.5 rounded-full border border-[#F4CBE0] bg-[#FDECF3] px-3 py-1.5 font-extrabold tabular-nums text-[#9C3560]">
              <Clock className="h-3.5 w-3.5" /> {fmtClock(masterSeconds)}
            </div>
          </div>
        </div>
      </header>

      {/* 2. FULL-WIDTH BOARD MODE (Desktop) / TABBED APP VIEW (Mobile) */}
      <main className="relative mx-auto w-full max-w-[1440px] flex-1 px-3.5 py-4 sm:px-6 sm:py-5 pb-24 lg:pb-6">
        <div
          className={`transition-all duration-300 ${
            drawerOpen ? "lg:grid lg:grid-cols-12 lg:gap-6 lg:items-start" : "flex justify-center"
          }`}
        >
          {/* PAPAN PERMAINAN VIRTUAL — Full Width saat drawer tertutup */}
          <div
            className={`w-full transition-all duration-300 ${
              drawerOpen ? "lg:col-span-7" : "max-w-[880px]"
            } ${mobileTab === "board" ? "block" : "hidden lg:block"}`}
          >
            <VirtualBoardTrack
              tokens={tokens}
              activeMissionCode={activeMission.code}
              diceValue={diceValue}
              rolling={rolling}
              canRoll={!rolling && !isHopping}
              rollCount={rollCount}
              isHopping={isHopping}
              onRollDice={handleRollDice}
              onDeckClick={handleDeckClick}
              onFinishClick={handleGoToFinalEvaluation}
            />
          </div>

          {/* COLLAPSIBLE RIGHT WORKSHEET DRAWER (Desktop open / Mobile Tantangan tab) */}
          <div
            className={`w-full ${
              drawerOpen ? "lg:col-span-5 lg:block" : "lg:hidden"
            } ${mobileTab === "challenge" ? "block" : "hidden"}`}
          >
            <Card className="overflow-hidden border-2 border-[#D4C7F0] shadow-[0_14px_38px_-14px_rgba(90,66,152,0.18)]">
              {/* Top Panel Chrome */}
              <div
                className={`p-5 text-white ${
                  activePanelType === "surprise"
                    ? "skillora-surprise-header"
                    : activePanelType === "scenario"
                    ? `bg-gradient-to-r ${activeMission.gradientClass}`
                    : "skillora-gradient"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge className="bg-white/20 text-white border-0 text-[10px]">
                    {activePanelType === "challenge"
                      ? `${activeChallenge.code} • ${BOARD_SKILL_LABELS[activeChallenge.skill]}`
                      : activePanelType === "surprise"
                      ? `${activeSurprise?.code ?? "SUR"} • Surprise Card`
                      : `${activeMission.code} • Scenario Card`}
                  </Badge>
                  <div className="flex items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-1 text-xs font-extrabold tabular-nums">
                      <Clock className="h-3.5 w-3.5" /> {fmtClock(challengeTimer)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setDrawerOpen(false)}
                      title="Tutup panel & kembali ke papan penuh"
                      className="hidden lg:inline-flex items-center gap-1 rounded-full bg-white/20 px-2 py-1 text-[11px] font-bold hover:bg-white/30 cursor-pointer"
                    >
                      Tutup <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <p className="mt-2 text-[10px] font-bold uppercase tracking-widest opacity-85">
                  ACTIVE CHALLENGE
                </p>
                <h2 className="font-heading text-xl font-extrabold leading-snug">
                  {activePanelType === "challenge"
                    ? activeChallenge.title
                    : activePanelType === "surprise"
                    ? activeSurprise?.title ?? "Kondisi Tak Terduga"
                    : activeMission.title}
                </h2>
              </div>

              <CardContent className="p-5 space-y-4">
                {/* Merged instruction text */}
                <div className="rounded-xl border border-[#E2DAF4] bg-[#F7F4FC] p-4 text-sm text-[#352557] leading-relaxed">
                  {activePanelType === "challenge"
                    ? renderCardTemplate(activeChallenge.instructionTemplate, activeMission.title)
                    : activePanelType === "surprise" && activeSurprise
                    ? renderCardTemplate(activeSurprise.modifierTemplate, activeMission.title)
                    : activeMission.contextPrompt}
                </div>

                {/* Hybrid QR Scanner Bridge Button */}
                <Button
                  type="button"
                  variant="outline"
                  className="w-full border-[#B9A7EB] text-[#321652]"
                  onClick={() => setScannerOpen(true)}
                >
                  <Camera className="h-4 w-4 text-[#7E6AE0]" />
                  SCAN QR KARTU / INPUT KODE
                </Button>

                {/* Structured Worksheet Form */}
                <div className="space-y-3 pt-1">
                  <div className="space-y-1.5">
                    <Label className="text-xs">Akar Masalah (Root Cause)</Label>
                    <Textarea
                      value={rootCause}
                      onChange={(e) => setRootCause(e.target.value)}
                      placeholder="Identifikasi akar masalah utama pada misi ini..."
                      className="min-h-[82px] bg-[#FAF8FE]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Opsi Solusi & Mitigasi</Label>
                    <Textarea
                      value={solution}
                      onChange={(e) => setSolution(e.target.value)}
                      placeholder="Tulis solusi terbaik, alasan pemilihan, serta cara mitigasi risiko..."
                      className="min-h-[96px] bg-[#FAF8FE]"
                    />
                  </div>
                </div>

                <Button
                  size="lg"
                  className="w-full"
                  disabled={submitting}
                  onClick={handleSubmitTurn}
                >
                  {submitting ? "Menyimpan..." : "Kirim Jawaban & Lanjut Turn"}
                  <ArrowRight className="h-4 w-4" />
                </Button>

                <button
                  type="button"
                  onClick={handleGoToFinalEvaluation}
                  className="w-full text-center text-xs font-bold text-[#7E6AE0] hover:underline pt-1 cursor-pointer inline-flex items-center justify-center gap-1"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Buka Final Evaluation & Radar 5 Soft Skills
                </button>
              </CardContent>
            </Card>
          </div>
          {/* MOBILE ONLY TAB: LEADERBOARD & TIM */}
          <div className={`lg:hidden space-y-4 ${mobileTab === "teams" ? "block" : "hidden"}`}>
            <Card className="p-4 space-y-3 border-[#DCD2F2]">
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-base font-extrabold text-[#2E1A4D] flex items-center gap-1.5">
                  <Trophy className="h-4.5 w-4.5 text-[#E5A13B]" /> Peringkat Kelompok
                </h2>
                <Badge variant="outline" className="font-mono text-[10px]">{sessionCode}</Badge>
              </div>
              <div className="space-y-2.5">
                {leaderboard.map((t, i) => (
                  <div
                    key={t.teamId}
                    className={`rounded-xl border p-3.5 flex items-center justify-between gap-3 ${
                      t.teamId === activeTeam.teamId
                        ? "border-[#7E6AE0] bg-[#F4EFFB]"
                        : "border-[#E2DAF4] bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-heading text-base font-extrabold text-[#7E6AE0] w-5">
                        #{i + 1}
                      </span>
                      <span
                        className="h-3 w-3 rounded-full shrink-0"
                        style={{ backgroundColor: t.color }}
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#2E1A4D] truncate">{t.teamName}</p>
                        <p className="text-[11px] text-[#6C5D85] truncate">
                          {t.members.join(", ")} · {formatRupiah(t.budget)}
                        </p>
                      </div>
                    </div>
                    <Badge variant="purple" className="shrink-0">{t.xp} XP</Badge>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-4 space-y-3 bg-[#FFF8EC] border-[#F2D5B8]">
              <p className="text-xs font-bold text-[#8A5A1A] flex items-center gap-1.5">
                <ShieldAlert className="h-4 w-4 text-[#E5A13B] shrink-0" />
                <span>
                  <strong>{activeTeam.teamName}</strong> sedang berada di petak{" "}
                  <strong>{currentSpace.label}</strong>.
                </span>
              </p>
              <Button className="w-full" size="lg" onClick={handleGoToFinalEvaluation}>
                <Trophy className="h-4 w-4" /> FINISH · Evaluasi Akhir
              </Button>
            </Card>
          </div>
        </div>
      </main>

      {/* 4. DESKTOP FOOTER: HORIZONTAL LEADERBOARD & STATUS AKTIF */}
      <footer className="hidden lg:block sticky bottom-0 z-20 border-t border-[#DCD2F2] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] flex-row items-center justify-between gap-2 px-6 py-3 text-xs">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-extrabold text-[#321652] inline-flex items-center gap-1">
              <Users className="h-3.5 w-3.5 text-[#7E6AE0]" /> Leaderboard:
            </span>
            {leaderboard.map((t, i) => (
              <span key={t.teamId} className="inline-flex items-center gap-1 font-semibold text-[#4E387E]">
                <span>{i + 1}. {t.teamName}</span>
                <strong className="text-[#7E6AE0]">({t.xp} XP)</strong>
                {i < leaderboard.length - 1 && <span className="text-[#CFC3EE] ml-2">|</span>}
              </span>
            ))}
          </div>
          <p className="text-[11px] font-semibold text-[#6C5D85] flex items-center gap-1.5">
            <ShieldAlert className="h-3.5 w-3.5 text-[#EC89B0] shrink-0" />
            <span>
              <strong>{activeTeam.teamName}</strong> sedang berada di petak{" "}
              <strong>{currentSpace.label}</strong>. Menunggu submit jawaban.
            </span>
          </p>
        </div>
      </footer>

      {/* 4b. MOBILE BOTTOM APP NAVIGATION */}
      <nav
        aria-label="Navigasi game mobile"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[#DCD2F2] bg-white/95 backdrop-blur-md shadow-[0_-6px_20px_-8px_rgba(90,66,152,0.18)] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-4 px-2 py-1.5">
          {[
            { key: "board", label: "Papan", icon: LayoutGrid },
            { key: "challenge", label: "Tantangan", icon: ClipboardList },
            { key: "teams", label: "Tim & Rank", icon: Trophy },
          ].map(({ key, label, icon: Icon }) => {
            const active = mobileTab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setMobileTab(key as "board" | "challenge" | "teams")}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-2 text-[10px] font-bold transition-colors cursor-pointer ${
                  active ? "text-[#7E6AE0] bg-[#F4EFFB]" : "text-[#7A6A94]"
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setScannerOpen(true)}
            className="flex flex-col items-center justify-center gap-0.5 rounded-xl py-2 text-[10px] font-bold text-[#9C3560] cursor-pointer"
          >
            <Camera className="h-5 w-5 text-[#EC89B0]" />
            <span>Scan QR</span>
          </button>
        </div>
      </nav>

      {/* VERTICAL COLLAPSED DRAWER TAB (Desktop only when right drawer closed) */}
      {!drawerOpen && (
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="hidden lg:flex fixed right-0 top-1/2 -translate-y-1/2 z-30 items-center gap-2 rounded-l-2xl border border-r-0 border-[#CBBCEE] bg-gradient-to-b from-[#7E6AE0] via-[#9E7DE3] to-[#EC89B0] px-2.5 py-5 text-white shadow-[-8px_8px_28px_-8px_rgba(90,66,152,0.45)] transition-all hover:pr-4 cursor-pointer"
          style={{ writingMode: "vertical-rl", textOrientation: "mixed" }}
        >
          <ChevronLeft className="h-4 w-4 rotate-90 shrink-0" />
          <span className="font-heading text-xs font-extrabold tracking-wide whitespace-nowrap">
            Buka Lembar Kerja (
            {activePanelType === "challenge"
              ? BOARD_SKILL_LABELS[activeChallenge.skill]
              : activePanelType === "surprise"
              ? "Surprise"
              : "Skenario"}
            ) • 1 Tantangan Aktif
          </span>
        </button>
      )}

      {/* ANIMATED CARD POPUP MODAL (triggered on token landing, deck click, or QR scan) */}
      <AnimatePresence>
        {cardPopupOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#2E1A4D]/60 p-4 backdrop-blur-xs"
            onClick={() => setCardPopupOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.78, y: 28, rotateY: -22 }}
              animate={{ opacity: 1, scale: 1, y: 0, rotateY: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 12 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md overflow-hidden rounded-3xl border-2 border-white bg-white shadow-[0_32px_70px_-18px_rgba(50,22,82,0.48)]"
            >
              <div
                className={`relative p-6 text-white ${
                  activePanelType === "surprise"
                    ? "skillora-surprise-header"
                    : activePanelType === "scenario"
                    ? `bg-gradient-to-br ${activeMission.gradientClass}`
                    : "skillora-gradient"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setCardPopupOpen(false)}
                  aria-label="Tutup kartu"
                  className="absolute right-4 top-4 rounded-full bg-white/20 p-1.5 hover:bg-white/30 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  <Badge className="bg-white/20 text-white border-0 text-[10px]">
                    {activePanelType === "challenge"
                      ? `CHALLENGE • ${activeChallenge.code}`
                      : activePanelType === "surprise"
                      ? `SURPRISE • ${activeSurprise?.code ?? "SUR"}`
                      : `SCENARIO • ${activeMission.code}`}
                  </Badge>
                  {landedSpaceLabel && (
                    <Badge className="bg-white/20 text-white border-0 text-[10px]">
                      {landedSpaceLabel}
                    </Badge>
                  )}
                </div>
                <h3 className="font-heading text-2xl font-extrabold leading-tight">
                  {activePanelType === "challenge"
                    ? activeChallenge.title
                    : activePanelType === "surprise"
                    ? activeSurprise?.title ?? "Surprise Event!"
                    : activeMission.title}
                </h3>
                <p className="mt-1 text-xs text-white/90">
                  Misi Aktif: <strong>{activeMission.title}</strong>
                </p>
              </div>

              <div className="p-6 space-y-5">
                <p className="text-sm text-[#3A2B5A] leading-relaxed rounded-2xl bg-[#F7F4FC] border border-[#E2DAF4] p-4">
                  {activePanelType === "challenge"
                    ? renderCardTemplate(activeChallenge.instructionTemplate, activeMission.title)
                    : activePanelType === "surprise" && activeSurprise
                    ? renderCardTemplate(activeSurprise.modifierTemplate, activeMission.title)
                    : activeMission.contextPrompt}
                </p>

                <div className="flex flex-wrap gap-2 text-xs">
                  {activePanelType === "challenge" && (
                    <>
                      <Badge variant="purple">
                        {BOARD_SKILL_LABELS[activeChallenge.skill]}
                      </Badge>
                      <Badge variant="outline">
                        <Clock className="h-3 w-3" /> {Math.round(activeChallenge.durationSeconds / 60)} Menit
                      </Badge>
                    </>
                  )}
                  {activePanelType === "surprise" && activeSurprise && (
                    <Badge variant="warning">
                      Bonus Adaptasi +{activeSurprise.adaptationBonusPoints} XP
                    </Badge>
                  )}
                </div>

                <div className="grid gap-2.5">
                  <Button
                    size="lg"
                    className="w-full"
                    onClick={() => {
                      setCardPopupOpen(false);
                      setDrawerOpen(true);
                      setMobileTab("challenge");
                    }}
                  >
                    Kerjakan Sekarang <ArrowRight className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => setCardPopupOpen(false)}
                  >
                    Tutup & Lihat Papan
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <InAppQrScannerModal
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onDetected={handleQrDetected}
      />
    </div>
  );
}
