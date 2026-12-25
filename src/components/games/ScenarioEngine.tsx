"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  History,
  MessageSquareText,
  Play,
  ShieldAlert,
  Sparkles,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/form-controls";
import { Avatar, Progress } from "@/components/ui/primitives";
import { EvaluationResultCard } from "@/components/evaluation/EvaluationResultCard";
import {
  GameSessionTopBar,
  LiveRubricCard,
  MissionIllustration,
} from "@/components/games/GamePlayChrome";
import { useAuth } from "@/components/providers/AuthProvider";
import { evaluateWrittenReasoning } from "@/lib/evaluation/engine";
import type {
  EvaluationDimension,
  EvaluationRecord,
  GameItem,
  RandomEvent,
  ScenarioChoice,
} from "@/lib/types";

interface DecisionLogEntry {
  stageTitle: string;
  choiceLabel: string;
  consequence: string;
  reasoning: string;
}

export function ScenarioEngine({ game }: { game: GameItem }) {
  const { user, refreshUser } = useAuth();
  const scenario = game.scenario!;
  const totalSeconds = Math.max(60, game.durationMinutes * 60);

  const [started, setStarted] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(totalSeconds);
  const [currentStageId, setCurrentStageId] = useState(scenario.stages[0]?.id ?? "");
  const [stageCount, setStageCount] = useState(0);
  const [resources, setResources] = useState({ ...scenario.initialResources });
  const [selectedChoice, setSelectedChoice] = useState<ScenarioChoice | null>(null);
  const [reasoning, setReasoning] = useState("");
  const [consequenceBanner, setConsequenceBanner] = useState<string | null>(null);
  const [activeEvent, setActiveEvent] = useState<RandomEvent | null>(null);
  const [triggeredEvents, setTriggeredEvents] = useState<string[]>([]);
  const [history, setHistory] = useState<DecisionLogEntry[]>([]);
  const [dimensionSignals, setDimensionSignals] = useState<Partial<Record<EvaluationDimension, number[]>>>({});
  const [evaluation, setEvaluation] = useState<EvaluationRecord | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const stage = scenario.stages.find((s) => s.id === currentStageId) ?? scenario.stages[0];

  // Live countdown timer while simulation is running
  useEffect(() => {
    if (!started || evaluation) return;
    const timer = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [started, evaluation]);

  // Live written reasoning preview indicators
  const liveReasoning = useMemo(
    () => evaluateWrittenReasoning([...history.map((h) => h.reasoning), reasoning].filter(Boolean)),
    [history, reasoning]
  );

  // Live per-competency rubric bars (updates dynamically after every decision!)
  const liveRubricItems = useMemo(() => {
    return game.rubric.map((criterion) => {
      const signals = dimensionSignals[criterion.dimension] ?? [];
      const objective = signals.length
        ? signals.reduce((a, b) => a + b, 0) / signals.length
        : 60 + ((criterion.dimension.length % 4) - 1) * 4;
      const blended =
        signals.length || reasoning.trim().length > 0
          ? Math.round(objective * 0.6 + liveReasoning.average * 0.4)
          : Math.round(objective);
      return {
        dimension: criterion.dimension,
        score: Math.max(20, Math.min(99, blended)),
        count: signals.length,
      };
    });
  }, [game.rubric, dimensionSignals, liveReasoning.average, reasoning]);

  function applyDelta(base: typeof resources, delta: Partial<typeof resources>) {
    return {
      budget: Math.max(0, Math.min(100, base.budget + (delta.budget ?? 0))),
      morale: Math.max(0, Math.min(100, base.morale + (delta.morale ?? 0))),
      trust: Math.max(0, Math.min(100, base.trust + (delta.trust ?? 0))),
      sustainability: Math.max(0, Math.min(100, base.sustainability + (delta.sustainability ?? 0))),
      time: Math.max(0, Math.min(100, base.time + (delta.time ?? 0))),
    };
  }

  async function finalizeSimulation(
    finalSignals: Partial<Record<EvaluationDimension, number[]>>,
    finalHistory: DecisionLogEntry[],
    finalResources: typeof resources
  ) {
    setSubmitting(true);
    try {
      const avgResource = Math.round(
        (finalResources.budget + finalResources.morale + finalResources.trust + finalResources.sustainability) / 4
      );
      const res = await fetch("/api/ai/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gameSlug: game.slug,
          rawDimensionSignals: finalSignals,
          reasoningSamples: finalHistory.map((h) => h.reasoning).filter(Boolean),
          resourceScore: avgResource,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Evaluasi simulasi gagal diproses.");
        return;
      }
      setEvaluation(data.evaluation);
      await refreshUser();
      toast.success(`Simulasi selesai! +${data.evaluation.xpEarned} XP diperoleh.`);
    } finally {
      setSubmitting(false);
    }
  }

  function handleConfirmDecision() {
    if (!selectedChoice) {
      toast.error("Pilih satu keputusan terlebih dahulu.");
      return;
    }
    if (selectedChoice.requiresReasoning && reasoning.trim().length < 12) {
      toast.error("Tuliskan minimal satu kalimat alasan untuk dinilai oleh rubrik.");
      return;
    }

    let updatedRes = applyDelta(resources, selectedChoice.resourceDelta);
    const updatedSignals: Partial<Record<EvaluationDimension, number[]>> = { ...dimensionSignals };
    for (const [dim, val] of Object.entries(selectedChoice.skillImpacts)) {
      const key = dim as EvaluationDimension;
      updatedSignals[key] = [...(updatedSignals[key] ?? []), val ?? 65];
    }

    const newEntry: DecisionLogEntry = {
      stageTitle: stage.title,
      choiceLabel: selectedChoice.label,
      consequence: selectedChoice.consequenceText,
      reasoning: reasoning.trim(),
    };
    const nextHistory = [...history, newEntry];
    setHistory(nextHistory);
    setDimensionSignals(updatedSignals);
    setConsequenceBanner(selectedChoice.consequenceText);

    const nextStageIdx = stageCount + 1;
    const eventToFire = scenario.randomEvents.find(
      (ev) => ev.triggerStageIndex === nextStageIdx && !triggeredEvents.includes(ev.id)
    );
    if (eventToFire) {
      updatedRes = applyDelta(updatedRes, eventToFire.resourceDelta);
      setActiveEvent(eventToFire);
      setTriggeredEvents((prev) => [...prev, eventToFire.id]);
      toast.warning(`SURPRISE CARD AKTIF: ${eventToFire.title}`);
    } else {
      setActiveEvent(null);
    }

    setResources(updatedRes);
    setStageCount(nextStageIdx);
    setSelectedChoice(null);
    setReasoning("");

    if (selectedChoice.nextStageId) {
      setCurrentStageId(selectedChoice.nextStageId);
    } else {
      finalizeSimulation(updatedSignals, nextHistory, updatedRes);
    }
  }

  function handleReplay() {
    setStarted(false);
    setRemainingSeconds(totalSeconds);
    setCurrentStageId(scenario.stages[0]?.id ?? "");
    setStageCount(0);
    setResources({ ...scenario.initialResources });
    setSelectedChoice(null);
    setReasoning("");
    setConsequenceBanner(null);
    setActiveEvent(null);
    setTriggeredEvents([]);
    setHistory([]);
    setDimensionSignals({});
    setEvaluation(null);
  }

  if (evaluation) {
    return <EvaluationResultCard evaluation={evaluation} onReplay={handleReplay} />;
  }

  if (!started) {
    return (
      <div className="space-y-5">
        <GameSessionTopBar
          sessionLabel={`${game.category} · ${game.durationMinutes} Menit`}
          remainingSeconds={totalSeconds}
          totalSeconds={totalSeconds}
          playerName={user?.fullName ?? "Pemain SKILLORA"}
          teamLabel={scenario.roleTitle}
        />

        <div className="grid lg:grid-cols-12 gap-5">
          <Card className="lg:col-span-4 border-[#DDD2F5] bg-gradient-to-b from-[#F5F1FC] to-white p-5 space-y-4">
            <Badge className="w-fit">MISI SIMULASI</Badge>
            <h2 className="font-heading text-2xl font-extrabold text-[#321652] uppercase leading-tight">
              {game.title}
            </h2>
            <MissionIllustration slug={game.slug} />
            <p className="text-xs text-[#5D4F7A] leading-relaxed">{scenario.introBrief}</p>
          </Card>

          <Card className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <Badge variant="pink">Mode Interaktif Berwaktu</Badge>
              <h1 className="font-heading text-3xl font-extrabold text-[#2E1A4D]">
                Siap memimpin sebagai {scenario.roleTitle}?
              </h1>
              <p className="text-sm text-[#6C5D85] leading-relaxed">
                Setiap pilihan memiliki bobot kompetensi berbeda (mis. tinggi pada <em>Leadership</em> namun rendah pada <em>Collaboration</em>). Penilaian akhir menggabungkan <strong>55% keputusan</strong> + <strong>45% kualitas alasan tertulis</strong> berbasis rubrik.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
                {Object.entries(resources).map(([key, val]) => (
                  <div key={key} className="rounded-xl border border-[#E2DAF4] bg-[#F7F4FC] p-3 text-center">
                    <p className="text-[11px] font-medium text-[#6C5D85]">
                      {scenario.resourceLabels[key as keyof typeof resources]}
                    </p>
                    <p className="font-heading text-xl font-extrabold text-[#321652]">{val}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#EFEAF9]">
              <p className="text-xs text-[#6C5D85]">
                {scenario.stages.length} tahap keputusan · {scenario.randomEvents.length} Surprise Card tersembunyi
              </p>
              <Button size="lg" onClick={() => setStarted(true)}>
                <Play className="h-4 w-4" /> Mulai Misi Sekarang
              </Button>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  const totalStages = Math.max(scenario.stages.length, stageCount + 1);
  const progressPct = Math.min(100, Math.round(((stageCount + 1) / totalStages) * 100));

  return (
    <div className="space-y-4">
      {/* Top Bar matching Reference Image 1 with Circular Countdown Timer */}
      <GameSessionTopBar
        sessionLabel={`Sesi Aktif · Tahap ${stageCount + 1}/${totalStages}`}
        remainingSeconds={remainingSeconds}
        totalSeconds={totalSeconds}
        playerName={user?.fullName ?? "Pemain"}
        teamLabel={scenario.roleTitle}
      />

      {/* 3-Column Game Workspace */}
      <div className="grid lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN: Mission Card + Problem Scenario + Active Surprise Card */}
        <div className="lg:col-span-3 space-y-4">
          <div className="rounded-2xl border-2 border-[#D7CBF2] bg-gradient-to-b from-[#F4EFFB] via-white to-white p-4 shadow-[0_10px_28px_-10px_rgba(90,66,152,0.14)] space-y-3.5">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#7E6AE0]">
                Misi Digital
              </p>
              <h2 className="font-heading text-lg font-extrabold text-[#321652] uppercase leading-tight mt-0.5">
                {game.title}
              </h2>
              <p className="text-[11px] text-[#6C5D85] mt-0.5">
                Kategori: {game.skills.slice(0, 2).join(" & ")}
              </p>
            </div>

            <MissionIllustration slug={game.slug} />

            <div className="space-y-1.5">
              <p className="text-xs font-extrabold text-[#2E1A4D]">Skenario Masalah:</p>
              <p className="text-xs text-[#54466F] leading-relaxed">{scenario.introBrief}</p>
            </div>

            {/* Compact Live Resources */}
            <div className="space-y-2 pt-2 border-t border-[#EFEAF9]">
              <p className="text-[11px] font-bold uppercase tracking-wide text-[#7A6A94]">Indikator Sumber Daya</p>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(resources).map(([key, val]) => (
                  <div key={key} className="rounded-lg bg-[#F7F4FC] px-2.5 py-1.5">
                    <div className="flex justify-between text-[10px] font-bold">
                      <span className="text-[#6C5D85] truncate">{scenario.resourceLabels[key as keyof typeof resources]}</span>
                      <span className={val < 35 ? "text-[#DC5473]" : "text-[#321652]"}>{val}%</span>
                    </div>
                    <div className="mt-1 h-1.5 rounded-full bg-white overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${val < 35 ? "bg-[#DC5473]" : val >= 75 ? "bg-[#2FA884]" : "bg-[#7E6AE0]"}`}
                        style={{ width: `${val}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Surprise Card Block (matches Image 1 amber + Image 2 soft pink header!) */}
            {activeEvent ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="overflow-hidden rounded-xl skillora-surprise-card shadow-sm"
              >
                <div className="skillora-surprise-header px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-white flex items-center gap-1.5">
                  <ShieldAlert className="h-3.5 w-3.5" /> Surprise Card Aktif!
                </div>
                <div className="p-3 space-y-1.5">
                  <p className="text-xs font-bold text-[#8E3548]">{activeEvent.title}</p>
                  <p className="text-[11px] text-[#6F4C24] leading-relaxed">{activeEvent.description}</p>
                  <Badge variant="warning" className="text-[10px]">{activeEvent.impactLabel}</Badge>
                </div>
              </motion.div>
            ) : (
              <div className="rounded-xl border border-[#F2D5B8] bg-[#FFF8EC] p-3 text-[11px] text-[#8A5A1A] flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-[#E5A13B]" />
                <span>
                  <strong>Catatan Dinamis:</strong> Kondisi tak terduga (<em>Surprise Card</em>) dapat aktif saat keputusanmu mengubah situasi.
                </span>
              </div>
            )}
          </div>
        </div>

        {/* CENTER COLUMN: Challenge & Decision Card */}
        <Card className="lg:col-span-6 border-[#E2DAF4]">
          <CardContent className="p-5 sm:p-6 space-y-5">
            <div>
              <h2 className="font-heading text-xl sm:text-2xl font-extrabold text-[#2E1A4D]">
                Tantangan: {stage.title}
              </h2>
              <div className="mt-3 rounded-xl bg-[#F7F4FC] p-3 space-y-2 border border-[#EAE2F8]">
                <div className="flex items-center justify-between text-xs font-bold text-[#321652]">
                  <span>Tugas {stageCount + 1} dari {totalStages}: Analisis & Keputusan</span>
                  <span className="text-[#7E6AE0]">{progressPct}%</span>
                </div>
                <Progress value={progressPct} className="h-2.5" />
              </div>
            </div>

            <AnimatePresence>
              {consequenceBanner && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="rounded-xl border border-[#C6EADE] bg-[#EFFBF6] p-3.5 flex gap-2.5 items-start"
                >
                  <CheckCircle2 className="h-4.5 w-4.5 text-[#2FA884] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[11px] font-bold uppercase text-[#1D7A5E]">Dampak Keputusan Sebelumnya</p>
                    <p className="text-xs text-[#274E42] leading-relaxed">{consequenceBanner}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Step 1: Situation + Choices */}
            <div className="space-y-3">
              <div className="flex items-start gap-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#7E6AE0] to-[#EC89B0] text-xs font-extrabold text-white">
                  1
                </span>
                <div className="space-y-1.5">
                  <p className="text-sm font-bold text-[#2E1A4D] leading-snug">{stage.situation}</p>
                  {stage.stakeholderNote && (
                    <p className="text-xs text-[#8A5A1A] bg-[#FFF8EC] border border-[#F4DFC0] rounded-lg px-2.5 py-1.5">
                      💬 {stage.stakeholderNote}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2.5 pl-0 sm:pl-8">
                {stage.choices.map((choice, idx) => {
                  const isSelected = selectedChoice?.id === choice.id;
                  const taggedDims = Object.keys(choice.skillImpacts);
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      onClick={() => setSelectedChoice(choice)}
                      className={`w-full rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                        isSelected
                          ? "border-[#7E6AE0] bg-gradient-to-r from-[#F4EFFB] to-[#FDF2F7] ring-2 ring-[#7E6AE0]/20 shadow-sm"
                          : "border-[#E2DAF4] bg-white hover:border-[#A799EB] hover:bg-[#FAF8FE]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-heading text-sm font-bold text-[#2E1A4D]">
                          <span className="mr-1.5 text-[#7E6AE0]">Solusi {idx + 1}:</span>
                          {choice.label}
                        </p>
                      </div>
                      <p className="text-xs text-[#6C5D85] mt-1 leading-relaxed">{choice.description}</p>
                      {taggedDims.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {taggedDims.slice(0, 3).map((d) => (
                            <span
                              key={d}
                              className="rounded-md bg-[#EFEAF9] px-2 py-0.5 text-[10px] font-semibold text-[#4B3182]"
                            >
                              {d}
                            </span>
                          ))}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Written Reasoning Rubric Box */}
            <div className="space-y-2.5">
              <div className="flex items-start gap-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#7E6AE0] to-[#EC89B0] text-xs font-extrabold text-white">
                  2
                </span>
                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-bold text-[#2E1A4D]">
                      Alasan & Strategi Tertulis (Bobot Rubrik 45%)
                    </p>
                    <span className="text-[11px] font-semibold text-[#7A6A94]">
                      {reasoning.trim().split(/\s+/).filter(Boolean).length} kata
                    </span>
                  </div>
                  <p className="text-xs text-[#6C5D85]">
                    {selectedChoice?.reasoningPrompt ??
                      "Jelaskan alasan pilihanmu, dampaknya terhadap stakeholder, serta cara mitigasi risiko."}
                  </p>
                  <Textarea
                    value={reasoning}
                    onChange={(e) => setReasoning(e.target.value)}
                    placeholder="Contoh: Karena keterbatasan anggaran, saya memilih pilot bertahap agar dampak pada pedagang kecil terukur dan risiko penolakan bisa dimitigasi..."
                    className="min-h-[100px] bg-[#FAF8FE] border-[#DCD2F2]"
                  />
                  {/* Live 3-indicator rubric pills */}
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      ["Kejelasan", liveReasoning.clarity],
                      ["Dampak", liveReasoning.impactAnalysis],
                      ["Mitigasi", liveReasoning.riskMitigation],
                    ].map(([label, score]) => (
                      <div key={String(label)} className="rounded-lg bg-[#F6F3FC] border border-[#E6DDF7] px-2.5 py-1.5 text-center">
                        <p className="text-[10px] font-semibold text-[#6C5D85]">{label}</p>
                        <p className="font-heading text-xs font-extrabold text-[#321652]">{score}%</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-[#EFEAF9]">
              <Button size="lg" disabled={!selectedChoice || submitting} onClick={handleConfirmDecision}>
                {submitting
                  ? "Menyimpan & Mengevaluasi..."
                  : selectedChoice?.nextStageId === null
                  ? "Simpan & Lihat Hasil Rubrik"
                  : "Simpan & Lanjutkan"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* RIGHT COLUMN: Team/Session Status + Live Soft Skills Rubric */}
        <div className="lg:col-span-3 space-y-4">
          <div className="rounded-2xl border border-[#E2DAF4] bg-white p-4 shadow-[0_8px_24px_-10px_rgba(90,66,152,0.09)] space-y-3.5">
            <h3 className="font-heading text-sm font-extrabold text-[#2E1A4D]">
              Status Sesi & Aktivitas
            </h3>
            <div className="flex items-center justify-around gap-2">
              {[
                { name: user?.fullName?.split(" ")[0] ?? "Kamu", role: "Leader", active: true },
                { name: "Siti", role: "Analis", active: false },
                { name: "Rian", role: "Strategi", active: false },
                { name: "Dina", role: "Riset", active: false },
              ].map((member) => (
                <div key={member.name} className="flex flex-col items-center gap-1">
                  <div className={`rounded-full p-0.5 ${member.active ? "bg-gradient-to-br from-[#8B7BEA] to-[#F28AB2]" : "bg-[#EFEAF9]"}`}>
                    <Avatar name={member.name} className="h-9 w-9 text-[11px]" />
                  </div>
                  <span className="text-[10px] font-bold text-[#2E1A4D] truncate max-w-[52px]">
                    {member.name}
                  </span>
                </div>
              ))}
            </div>
            <div className="space-y-1.5 border-t border-[#F0EBF9] pt-2.5 text-[11px] text-[#6C5D85]">
              <p className="flex items-center gap-1.5">
                <MessageSquareText className="h-3.5 w-3.5 text-[#7E6AE0] shrink-0" />
                {selectedChoice ? "Sedang menyusun alasan..." : "Menunggu pilihan keputusan..."}
              </p>
              <p className="flex items-center gap-1.5">
                <Upload className="h-3.5 w-3.5 text-[#2FA884] shrink-0" />
                {history.length} keputusan tersimpan
              </p>
            </div>
          </div>

          <LiveRubricCard items={liveRubricItems} />

          {/* Compact Decision History */}
          {history.length > 0 && (
            <div className="rounded-2xl border border-[#E2DAF4] bg-white p-4 space-y-2.5">
              <p className="text-xs font-extrabold text-[#2E1A4D] flex items-center gap-1.5">
                <History className="h-3.5 w-3.5 text-[#7E6AE0]" /> Riwayat Keputusan
              </p>
              <div className="max-h-48 overflow-y-auto space-y-2">
                {history.map((h, i) => (
                  <div key={i} className="rounded-lg bg-[#F7F4FC] p-2.5 text-[11px]">
                    <p className="font-bold text-[#321652] line-clamp-1">{h.choiceLabel}</p>
                    {h.reasoning && <p className="text-[#6C5D85] italic line-clamp-2 mt-0.5">“{h.reasoning}”</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
