"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  CheckCircle2,
  Clock,
  Flag,
  KeyRound,
  Plus,
  Send,
  ShieldAlert,
  Sparkles,
  Trash2,
  Trophy,
  Users,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Label, Select, Textarea } from "@/components/ui/form-controls";
import { Progress } from "@/components/ui/primitives";
import { InAppQrScannerModal } from "@/components/board/QrTools";
import {
  BOARD_SKILLS,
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
import { generateId } from "@/lib/utils";
import type { TeamMemberInfo } from "@/lib/store/hybrid-sessions";

function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

function BoardScanContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const store = useHybridBoardStore();

  const [mounted, setMounted] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [manualInput, setManualInput] = useState("");
  const [showSetup, setShowSetup] = useState(false);

  // Team setup form
  const [sessionCodeInput, setSessionCodeInput] = useState("SKL-402");
  const [teamNameInput, setTeamNameInput] = useState("");
  const [membersInput, setMembersInput] = useState<TeamMemberInfo[]>([
    { name: "", role: "Leader" },
    { name: "", role: "Notulen" },
    { name: "", role: "Presenter" },
  ]);

  // Structured worksheet state
  const [rootCause, setRootCause] = useState("");
  const [solution, setSolution] = useState("");
  const [estimatedBudget, setEstimatedBudget] = useState<string>("");
  const [challengeRemaining, setChallengeRemaining] = useState<number>(300);
  const [submitting, setSubmitting] = useState(false);
  const [lastFeedback, setLastFeedback] = useState<string>("");

  const qType = searchParams.get("type");
  const qId = searchParams.get("id");

  const activeCardEntry = useMemo(() => {
    if (!qType || !qId) return null;
    if (qType === "scenario") {
      const card = SCENARIO_CARDS.find((c) => c.id === qId || c.code.toLowerCase() === qId.toLowerCase());
      return card ? { type: "scenario" as const, card } : null;
    }
    if (qType === "challenge") {
      const card = CHALLENGE_CARDS.find((c) => c.id === qId || c.code.toLowerCase() === qId.toLowerCase());
      return card ? { type: "challenge" as const, card } : null;
    }
    if (qType === "surprise") {
      const card = SURPRISE_CARDS.find((c) => c.id === qId || c.code.toLowerCase() === qId.toLowerCase());
      return card ? { type: "surprise" as const, card } : null;
    }
    return null;
  }, [qType, qId]);

  useEffect(() => {
    setMounted(true);
    setSessionCodeInput(store.sessionCode || "SKL-402");
    setTeamNameInput(store.teamName || "");
    if (!store.teamId) {
      setShowSetup(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Push scan actions to server & update Zustand persistent state
  const pushScanToServer = useCallback(
    async (cardCode: string, scannedAt: string) => {
      if (!store.teamId) return;
      try {
        await fetch("/api/hybrid/sessions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "scan_card",
            sessionCode: store.sessionCode || "SKL-402",
            teamId: store.teamId,
            teamName: store.teamName || "Kelompok Demo",
            cardCode,
            scannedAt,
          }),
        });
      } catch {
        // Offline-safe: local Zustand still works
      }
    },
    [store.sessionCode, store.teamId, store.teamName]
  );

  // Automatically process scanned card from URL query params
  useEffect(() => {
    if (!mounted || !activeCardEntry) return;
    const cardCode = activeCardEntry.card.code;
    const scannedAt = store.recordScanTimestamp(cardCode);

    if (activeCardEntry.type === "scenario") {
      store.setActiveMission(activeCardEntry.card);
      toast.success(`Misi Aktif diatur: ${activeCardEntry.card.title}`);
      pushScanToServer(cardCode, scannedAt);
    } else if (activeCardEntry.type === "surprise") {
      const missionTitle = store.activeMission?.title ?? SCENARIO_CARDS[0].title;
      const rendered = renderCardTemplate(activeCardEntry.card.modifierTemplate, missionTitle);
      const isNew = !store.appliedSurprises.includes(cardCode);
      store.applySurpriseEffect({
        code: cardCode,
        renderedText: rendered,
        budgetDelta: activeCardEntry.card.budgetDelta,
        budgetPercentDelta: activeCardEntry.card.budgetPercentDelta,
        adaptationBonusPoints: activeCardEntry.card.adaptationBonusPoints,
      });
      if (isNew) {
        toast.warning(`SURPRISE CARD AKTIF: ${activeCardEntry.card.title}`);
        pushScanToServer(cardCode, scannedAt);
      }
    } else if (activeCardEntry.type === "challenge") {
      setChallengeRemaining(activeCardEntry.card.durationSeconds);
      pushScanToServer(cardCode, scannedAt);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted, activeCardEntry?.card.code]);

  // Countdown timer for active Challenge Card
  useEffect(() => {
    if (!mounted || activeCardEntry?.type !== "challenge") return;
    const t = setInterval(() => {
      setChallengeRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [mounted, activeCardEntry?.type, activeCardEntry?.card.id]);

  // Real-time poll server for facilitator grades & master feedback
  useEffect(() => {
    if (!mounted || !store.teamId || !store.sessionCode) return;
    const sync = async () => {
      try {
        const res = await fetch(`/api/hybrid/sessions?code=${encodeURIComponent(store.sessionCode)}`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = await res.json();
        const serverTeam = data.session?.teams?.find((t: { teamId: string }) => t.teamId === store.teamId);
        const serverSubs = (data.session?.submissions ?? []).filter(
          (s: TeamSubmission) => s.teamId === store.teamId
        );
        if (serverTeam) {
          store.syncFromServerTeam({
            points: serverTeam.points,
            remainingBudget: serverTeam.remainingBudget,
            skillScores: serverTeam.skillScores,
            skillCounts: serverTeam.skillCounts,
            submissions: serverSubs,
          });
          const latestGraded = serverSubs.find((s: TeamSubmission) => s.grading?.feedback);
          if (latestGraded?.grading?.feedback) {
            setLastFeedback(latestGraded.grading.feedback);
          }
        }
      } catch {
        // Keep local state silently
      }
    };
    sync();
    const interval = setInterval(sync, 3500);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted, store.teamId, store.sessionCode]);

  function handleNavigateByCodeOrUrl(raw: string) {
    const trimmed = raw.trim();
    if (!trimmed) return;
    if (trimmed.includes("/board/scan?")) {
      const idx = trimmed.indexOf("/board/scan?");
      router.push(trimmed.slice(idx));
      return;
    }
    const found = findBoardCardByCode(trimmed);
    if (!found) {
      toast.error(`Kode kartu "${trimmed}" tidak ditemukan. Coba SCN-01, CHG-COMM-01, atau SUR-01.`);
      return;
    }
    if (found.type === "scenario") {
      router.push(`/board/scan?type=scenario&id=${found.card.id}`);
    } else if (found.type === "challenge") {
      router.push(`/board/scan?type=challenge&skill=${found.card.skill}&id=${found.card.id}`);
    } else {
      router.push(`/board/scan?type=surprise&id=${found.card.id}`);
    }
  }

  async function handleSaveTeamSetup(e: React.FormEvent) {
    e.preventDefault();
    if (!teamNameInput.trim()) {
      toast.error("Masukkan nama kelompok terlebih dahulu.");
      return;
    }
    const cleanMembers = membersInput.filter((m) => m.name.trim());
    const id = store.teamId || generateId("team");
    const code = sessionCodeInput.trim().toUpperCase() || "SKL-402";
    store.setTeamSetup({
      sessionCode: code,
      teamId: id,
      teamName: teamNameInput.trim(),
      members: cleanMembers.length ? cleanMembers : [{ name: teamNameInput.trim(), role: "Leader" }],
    });
    if (!store.activeMission) {
      store.setActiveMission(SCENARIO_CARDS[0]);
    }
    try {
      await fetch("/api/hybrid/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "join_team",
          sessionCode: code,
          teamId: id,
          teamName: teamNameInput.trim(),
          members: cleanMembers.length ? cleanMembers : [{ name: teamNameInput.trim(), role: "Leader" }],
          scenarioId: store.activeMission?.id ?? "mission-01",
        }),
      });
    } catch {
      // Allow offline setup
    }
    toast.success(`Kelompok "${teamNameInput.trim()}" terhubung ke sesi ${code}!`);
    setShowSetup(false);
  }

  async function handleSubmitChallenge(card: ChallengeCard) {
    if (challengeRemaining <= 0) {
      toast.error("Waktu habis — pengiriman jawaban dikunci otomatis.");
      return;
    }
    const combined = `${rootCause.trim()} ${solution.trim()}`.trim();
    if (combined.split(/\s+/).filter(Boolean).length < 4) {
      toast.error("Tuliskan minimal satu kalimat alasan / solusi sebelum mengirim.");
      return;
    }
    setSubmitting(true);
    try {
      const scannedAt = store.recordScanTimestamp(card.code);
      const submittedAt = new Date().toISOString();
      const durationSeconds = Math.max(
        1,
        Math.round((new Date(submittedAt).getTime() - new Date(scannedAt).getTime()) / 1000)
      );
      const isAnomaly = durationSeconds < 60;
      const parsedBudget = Math.max(0, Number(estimatedBudget.replace(/[^\d]/g, "")) || 0);

      // Evaluate Written Reasoning on 3 rubric indicators
      const reasoning = evaluateWrittenReasoning([rootCause, solution]);
      const budgetPenalty = parsedBudget > store.remainingBudget ? 12 : 0;
      const estimatedScore = Math.max(30, Math.min(98, reasoning.average - budgetPenalty));

      const submission: TeamSubmission = {
        teamId: store.teamId || "team-demo",
        teamName: store.teamName || "Kelompok Demo",
        cardCode: card.code,
        skill: card.skill,
        scannedAt,
        submittedAt,
        durationSeconds,
        isAnomaly,
        answer: {
          rootCause: rootCause.trim(),
          solution: solution.trim(),
          estimatedBudget: parsedBudget,
        },
      };

      store.recordChallengeSubmission({
        cardId: card.id,
        cardCode: card.code,
        title: card.title,
        skill: card.skill,
        rubricWeights: card.rubricWeights,
        estimatedScore,
        submission,
      });

      await fetch("/api/hybrid/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit_answer",
          sessionCode: store.sessionCode || "SKL-402",
          submission,
        }),
      }).catch(() => {});

      setRootCause("");
      setSolution("");
      setEstimatedBudget("");
      toast.success(
        `Jawaban ${card.code} tersimpan & dikirim ke pengajar! (Durasi: ${durationSeconds} dtk${isAnomaly ? " · Anomali <60s tercatat" : ""})`
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (!mounted) {
    return <div className="min-h-screen bg-[#F3EFFA] p-6 animate-pulse" />;
  }

  const activeMission: ScenarioCard = store.activeMission ?? SCENARIO_CARDS[0];

  return (
    <div className="min-h-screen pb-20">
      {/* Sticky Live Mission State Bar */}
      <div className="sticky top-0 z-30 border-b border-[#DCD2F2] bg-white/95 backdrop-blur-md shadow-sm">
        <div className="mx-auto max-w-4xl px-4 py-3 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <BrandLogo compact href="/board/scan" />
              <div className="min-w-0 border-l border-[#E2DAF4] pl-2.5">
                <p className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#2FA884]">
                  <span className="h-2 w-2 rounded-full bg-[#2FA884] animate-pulse" />
                  LIVE · {store.sessionCode || "SKL-402"}
                </p>
                <p className="font-heading text-xs sm:text-sm font-extrabold text-[#2E1A4D] truncate">
                  {activeMission.code}: {activeMission.title}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowSetup(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DCD2F2] bg-[#F7F4FC] px-3 py-1 text-[11px] font-bold text-[#321652] hover:bg-[#EFEAF9] cursor-pointer"
            >
              <Users className="h-3.5 w-3.5 text-[#7E6AE0]" />
              {store.teamName || "Setup Kelompok"}
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="flex items-center gap-1.5 rounded-xl bg-[#EFFBF6] border border-[#C6EADE] px-2.5 py-1.5 font-bold text-[#1D7A5E]">
              <Wallet className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{formatRupiah(store.remainingBudget)}</span>
            </div>
            <div className="flex items-center gap-1.5 rounded-xl bg-[#F6F3FC] border border-[#E2DAF4] px-2.5 py-1.5 font-bold text-[#321652]">
              <Trophy className="h-3.5 w-3.5 text-[#E5A13B] shrink-0" />
              <span>Poin: {store.points}</span>
            </div>
            <div className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 font-extrabold tabular-nums border ${
              activeCardEntry?.type === "challenge" && challengeRemaining <= 30
                ? "bg-[#FDECF0] border-[#F4C2CE] text-[#AE3150]"
                : "bg-[#FDECF3] border-[#F4CBE0] text-[#9C3560]"
            }`}>
              <Clock className="h-3.5 w-3.5 shrink-0" />
              <span>{activeCardEntry?.type === "challenge" ? formatClock(challengeRemaining) : "Ready"}</span>
            </div>
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-4xl px-4 py-5 space-y-5">
        {/* Quick QR Scan + Manual Code Fallback */}
        <Card className="p-4 border-[#DCD2F2]">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <Button onClick={() => setScannerOpen(true)} className="sm:w-auto shrink-0">
              <Camera className="h-4 w-4" /> Scan QR Kartu
            </Button>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleNavigateByCodeOrUrl(manualInput);
                setManualInput("");
              }}
              className="flex flex-1 gap-2"
            >
              <div className="relative flex-1">
                <KeyRound className="h-4 w-4 text-[#8E7FAE] absolute left-3 top-3" />
                <Input
                  placeholder="Kode manual: SCN-01, CHG-COMM-01, SUR-01"
                  value={manualInput}
                  onChange={(e) => setManualInput(e.target.value.toUpperCase())}
                  className="pl-9 uppercase font-mono text-xs"
                />
              </div>
              <Button type="submit" variant="secondary">Simulasi Scan</Button>
            </form>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[10px]">
            <span className="font-bold text-[#6C5D85] mr-1">Coba cepat:</span>
            {["SCN-01", "SCN-02", "CHG-COMM-01", "CHG-PS-01", "CHG-LEAD-01", "SUR-01", "SUR-03"].map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => handleNavigateByCodeOrUrl(code)}
                className="rounded-md bg-[#EFEAF9] px-2 py-0.5 font-mono font-bold text-[#321652] hover:bg-[#DFD4F6] cursor-pointer"
              >
                {code}
              </button>
            ))}
          </div>
        </Card>

        {/* Live Feedback Banner from Facilitator */}
        {lastFeedback && (
          <div className="rounded-2xl border border-[#C6EADE] bg-[#EFFBF6] p-4 text-xs text-[#1D7A5E] flex items-start gap-2.5">
            <CheckCircle2 className="h-4.5 w-4.5 shrink-0 mt-0.5" />
            <div>
              <p className="font-extrabold uppercase tracking-wide">Feedback Pengajar Masuk!</p>
              <p className="mt-0.5 text-[#274E42] leading-relaxed">{lastFeedback}</p>
            </div>
          </div>
        )}

        {/* Active Surprise Modifier Alert */}
        {store.activeSurpriseText && activeCardEntry?.type !== "surprise" && (
          <div className="rounded-2xl skillora-surprise-card overflow-hidden">
            <div className="skillora-surprise-header px-4 py-1.5 text-[11px] font-extrabold text-white flex items-center gap-1.5">
              <ShieldAlert className="h-3.5 w-3.5" /> SURPRISE CARD AKTIF ({store.activeSurpriseCode})
            </div>
            <p className="p-3 text-xs text-[#6F4C24] leading-relaxed">{store.activeSurpriseText}</p>
          </div>
        )}

        {/* Main Combined Card Dashboard */}
        {activeCardEntry?.type === "scenario" && (
          <Card className="overflow-hidden border-2 border-[#CBBCEE]">
            <div className={`bg-gradient-to-r ${activeCardEntry.card.gradientClass} p-6 text-white space-y-1.5`}>
              <Badge className="bg-white/20 text-white border-0">
                SCENARIO CARD · {activeCardEntry.card.code}
              </Badge>
              <h1 className="font-heading text-2xl font-extrabold">{activeCardEntry.card.title}</h1>
              <p className="text-sm text-white/90">{activeCardEntry.card.subtitle}</p>
            </div>
            <CardContent className="p-6 space-y-4">
              <p className="text-sm text-[#3C2B5F] leading-relaxed">{activeCardEntry.card.contextPrompt}</p>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-[#F7F4FC] p-3">
                  <p className="text-[#6C5D85]">Anggaran Awal</p>
                  <p className="font-heading text-lg font-extrabold text-[#321652]">
                    {formatRupiah(activeCardEntry.card.initialBudget)}
                  </p>
                </div>
                <div className="rounded-xl bg-[#F7F4FC] p-3">
                  <p className="text-[#6C5D85]">Durasi Sesi</p>
                  <p className="font-heading text-lg font-extrabold text-[#321652]">
                    {activeCardEntry.card.durationMinutes} Menit
                  </p>
                </div>
              </div>
              <Button onClick={() => handleNavigateByCodeOrUrl("CHG-COMM-01")}>
                Lanjut ke Tantangan Pertama <ArrowRight className="h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        )}

        {activeCardEntry?.type === "surprise" && (
          <Card className="overflow-hidden skillora-surprise-card shadow-md">
            <div className="skillora-surprise-header p-5 text-white space-y-1">
              <Badge className="bg-white/25 text-white border-0">
                SURPRISE CARD · {activeCardEntry.card.code}
              </Badge>
              <h1 className="font-heading text-2xl font-extrabold">{activeCardEntry.card.title}</h1>
            </div>
            <CardContent className="p-6 space-y-4">
              <p className="text-sm text-[#6F4C24] leading-relaxed font-medium">
                {renderCardTemplate(activeCardEntry.card.modifierTemplate, activeMission.title)}
              </p>
              <div className="flex flex-wrap gap-2">
                {activeCardEntry.card.budgetPercentDelta !== undefined && (
                  <Badge variant="danger">Anggaran {activeCardEntry.card.budgetPercentDelta}%</Badge>
                )}
                {activeCardEntry.card.budgetDelta !== 0 && (
                  <Badge variant={activeCardEntry.card.budgetDelta > 0 ? "success" : "danger"}>
                    Anggaran {activeCardEntry.card.budgetDelta > 0 ? "+" : ""}{formatRupiah(activeCardEntry.card.budgetDelta)}
                  </Badge>
                )}
                <Badge variant="warning">
                  Bonus Adaptasi +{activeCardEntry.card.adaptationBonusPoints} Poin
                </Badge>
              </div>
              <p className="text-xs text-[#8A5A1A]">
                Sisa anggaran tim Anda sekarang: <strong>{formatRupiah(store.remainingBudget)}</strong>.
              </p>
              <Button onClick={() => handleNavigateByCodeOrUrl("CHG-PS-01")}>
                Sesuaikan Strategi di Challenge Card <ArrowRight className="h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        )}

        {activeCardEntry?.type === "challenge" && (
          <Card className="overflow-hidden border-2 border-[#CBBCEE]">
            <div className="skillora-gradient p-5 text-white space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge className="bg-white/20 text-white border-0">
                  CHALLENGE · {activeCardEntry.card.code}
                </Badge>
                <Badge className="bg-white/20 text-white border-0">
                  {BOARD_SKILL_LABELS[activeCardEntry.card.skill]}
                </Badge>
              </div>
              <h1 className="font-heading text-xl sm:text-2xl font-extrabold">
                {activeCardEntry.card.title}
              </h1>
              <p className="text-xs text-white/85">
                Tergabung otomatis dengan Misi Aktif: <strong>{activeMission.title}</strong>
              </p>
            </div>
            <CardContent className="p-5 sm:p-6 space-y-5">
              {/* Combined Instruction */}
              <div className="rounded-xl bg-[#F6F3FC] border border-[#E2DAF4] p-4 space-y-1.5">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#7E6AE0]">
                  Instruksi Tugas Gabungan
                </p>
                <p className="text-sm text-[#2E1A4D] leading-relaxed font-medium">
                  {renderCardTemplate(activeCardEntry.card.instructionTemplate, activeMission.title)}
                </p>
              </div>

              {/* Structured Team Worksheet */}
              <div className="space-y-4">
                <h2 className="font-heading text-base font-extrabold text-[#2E1A4D]">
                  Lembar Kerja Tim
                </h2>
                <div className="space-y-1.5">
                  <Label>Akar Masalah Utama</Label>
                  <Textarea
                    value={rootCause}
                    onChange={(e) => setRootCause(e.target.value)}
                    disabled={challengeRemaining <= 0}
                    placeholder="Jelaskan akar masalah yang dihadapi pada skenario ini..."
                    className="min-h-[82px] bg-[#FAF8FE]"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Opsi Solusi & Alasan Tertulis (Wajib min. 1 kalimat)</Label>
                  <Textarea
                    value={solution}
                    onChange={(e) => setSolution(e.target.value)}
                    disabled={challengeRemaining <= 0}
                    placeholder="Tuliskan pesan/solusi konkret beserta alasan, dampak stakeholder, dan mitigasi risiko..."
                    className="min-h-[96px] bg-[#FAF8FE]"
                  />
                </div>
                <div className="space-y-1.5 max-w-xs">
                  <Label>Estimasi Anggaran Solusi (Rupiah)</Label>
                  <Input
                    type="number"
                    min={0}
                    value={estimatedBudget}
                    onChange={(e) => setEstimatedBudget(e.target.value)}
                    disabled={challengeRemaining <= 0}
                    placeholder={`Maks. ${store.remainingBudget}`}
                    className="bg-[#FAF8FE]"
                  />
                  {Number(estimatedBudget) > store.remainingBudget && (
                    <p className="text-[11px] text-[#DC5473] flex items-center gap-1 font-semibold">
                      <AlertTriangle className="h-3.5 w-3.5" /> Melebihi sisa anggaran tim ({formatRupiah(store.remainingBudget)})
                    </p>
                  )}
                </div>

                {/* Rubric Weight Transparency */}
                <div className="rounded-xl bg-[#FAF8FE] border border-[#E2DAF4] p-3 space-y-2">
                  <p className="text-[10px] font-bold uppercase text-[#6C5D85]">
                    Bobot Rubrik Kartu (Total 100%)
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {BOARD_SKILLS.map((sk) => (
                      <Badge key={sk} variant={sk === activeCardEntry.card.skill ? "purple" : "neutral"} className="text-[10px]">
                        {BOARD_SKILL_LABELS[sk]} {activeCardEntry.card.rubricWeights[sk]}%
                      </Badge>
                    ))}
                  </div>
                </div>

                <Button
                  size="lg"
                  className="w-full"
                  disabled={submitting || challengeRemaining <= 0}
                  onClick={() => handleSubmitChallenge(activeCardEntry.card)}
                >
                  <Send className="h-4 w-4" />
                  {challengeRemaining <= 0
                    ? "Waktu Habis (Terkunci)"
                    : submitting
                    ? "Mengirim..."
                    : "Simpan & Kirim Jawaban"}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {!activeCardEntry && (
          <Card className="p-8 text-center space-y-3 border-dashed border-[#CBBCEE] bg-white/80">
            <Sparkles className="h-8 w-8 text-[#7E6AE0] mx-auto" />
            <h2 className="font-heading text-xl font-extrabold text-[#2E1A4D]">
              Mulai Hybrid QR Board Game
            </h2>
            <p className="text-sm text-[#6C5D85] max-w-md mx-auto">
              Scan Scenario Card di petak START (`SCN-01` atau `SCN-02`), lalu lanjutkan ke Challenge Card & Surprise Card menggunakan QR atau tombol kode cepat di atas.
            </p>
          </Card>
        )}

        {/* Mission History + End-of-Game CTA */}
        <Card className="p-5 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-heading text-base font-extrabold text-[#2E1A4D]">Riwayat Misi Kelompok</h3>
            <Link href="/board/final-evaluation">
              <Button size="sm" variant="success">
                <Flag className="h-3.5 w-3.5" /> FINISH · Evaluasi Akhir
              </Button>
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="success">✅ {activeMission.code} (Aktif)</Badge>
            {store.appliedSurprises.map((code) => (
              <Badge key={code} variant="warning">⚡ {code}</Badge>
            ))}
            {store.completedChallenges.map((c) => (
              <Badge key={c.cardCode} variant={c.status === "dinilai" ? "success" : "default"}>
                {c.status === "dinilai" ? "✅" : "⏳"} {c.cardCode} ({c.status === "dinilai" ? `Dinilai ${c.score}` : "Menunggu"})
              </Badge>
            ))}
          </div>
          <div className="grid sm:grid-cols-5 gap-2 pt-2">
            {BOARD_SKILLS.map((sk) => (
              <div key={sk} className="rounded-lg bg-[#F7F4FC] p-2 space-y-1">
                <div className="flex justify-between text-[10px] font-bold">
                  <span className="truncate text-[#6C5D85]">{BOARD_SKILL_LABELS[sk].split(" ")[0]}</span>
                  <span className="text-[#321652]">{store.skillScores[sk] ?? 0}%</span>
                </div>
                <Progress value={store.skillScores[sk] ?? 0} className="h-1.5" />
              </div>
            ))}
          </div>
        </Card>
      </main>

      {/* Setup Kelompok Modal */}
      {showSetup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2E1A4D]/60 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleSaveTeamSetup}
            className="w-full max-w-md rounded-2xl border border-[#E2DAF4] bg-white p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <h2 className="font-heading text-xl font-extrabold text-[#2E1A4D]">
              Setup Kelompok Hybrid Board
            </h2>
            <p className="text-xs text-[#6C5D85]">
              Masukkan kode sesi dari pengajar agar aktivitas tim Anda muncul langsung di layar monitor kelas.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Kode Sesi</Label>
                <Input
                  value={sessionCodeInput}
                  onChange={(e) => setSessionCodeInput(e.target.value.toUpperCase())}
                  placeholder="SKL-402"
                  className="uppercase font-mono font-bold"
                  required
                />
              </div>
              <div className="space-y-1">
                <Label>Nama Kelompok</Label>
                <Input
                  value={teamNameInput}
                  onChange={(e) => setTeamNameInput(e.target.value)}
                  placeholder="Tim Garuda"
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Daftar Anggota & Peran</Label>
                <button
                  type="button"
                  onClick={() => setMembersInput((p) => [...p, { name: "", role: "Anggota" }])}
                  className="text-xs font-bold text-[#7E6AE0] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> Tambah
                </button>
              </div>
              {membersInput.map((m, idx) => (
                <div key={idx} className="flex gap-2">
                  <Input
                    placeholder={`Anggota ${idx + 1}`}
                    value={m.name}
                    onChange={(e) =>
                      setMembersInput((p) => p.map((it, i) => (i === idx ? { ...it, name: e.target.value } : it)))
                    }
                  />
                  <Select
                    value={m.role}
                    onChange={(e) =>
                      setMembersInput((p) => p.map((it, i) => (i === idx ? { ...it, role: e.target.value as TeamMemberInfo["role"] } : it)))
                    }
                    className="w-32"
                  >
                    <option>Leader</option>
                    <option>Notulen</option>
                    <option>Presenter</option>
                    <option>Analis</option>
                    <option>Anggota</option>
                  </Select>
                  {membersInput.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => setMembersInput((p) => p.filter((_, i) => i !== idx))}
                    >
                      <Trash2 className="h-4 w-4 text-[#DC5473]" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              {store.teamId && (
                <Button type="button" variant="outline" onClick={() => setShowSetup(false)}>
                  Tutup
                </Button>
              )}
              <Button type="submit">Gabung & Mulai Bermain</Button>
            </div>
          </form>
        </div>
      )}

      {/* Mobile Quick-Action Bottom Bar */}
      <nav
        aria-label="Navigasi cepat mobile"
        className="sm:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[#DCD2F2] bg-white/95 backdrop-blur-md shadow-[0_-6px_20px_-8px_rgba(90,66,152,0.18)] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-4 px-2 py-1.5 text-[10px] font-bold">
          <button
            type="button"
            onClick={() => setScannerOpen(true)}
            className="flex flex-col items-center gap-0.5 rounded-xl py-2 text-[#7E6AE0] bg-[#F4EFFB] cursor-pointer"
          >
            <Camera className="h-5 w-5" />
            <span>Scan QR</span>
          </button>
          <Link
            href={`/board-game/${store.sessionCode || "SKL-402"}`}
            className="flex flex-col items-center gap-0.5 rounded-xl py-2 text-[#6C5D85]"
          >
            <Sparkles className="h-5 w-5" />
            <span>Papan</span>
          </Link>
          <Link
            href="/board/final-evaluation"
            className="flex flex-col items-center gap-0.5 rounded-xl py-2 text-[#1D7A5E]"
          >
            <Trophy className="h-5 w-5" />
            <span>Evaluasi</span>
          </Link>
          <button
            type="button"
            onClick={() => setShowSetup(true)}
            className="flex flex-col items-center gap-0.5 rounded-xl py-2 text-[#6C5D85] cursor-pointer"
          >
            <Users className="h-5 w-5" />
            <span>Tim</span>
          </button>
        </div>
      </nav>

      <InAppQrScannerModal
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onDetected={handleNavigateByCodeOrUrl}
      />
    </div>
  );
}

export default function BoardScanPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F3EFFA] p-8 animate-pulse" />}>
      <BoardScanContent />
    </Suspense>
  );
}
