"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Download,
  ExternalLink,
  Pause,
  Play,
  Plus,
  Printer,
  QrCode,
  Radio,
  RotateCcw,
  Trophy,
} from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/primitives";
import { Input, Label, Select, Textarea } from "@/components/ui/form-controls";
import { QrCodeImage } from "@/components/board/QrTools";
import { SimpleBarChart, SkillRadarChart } from "@/components/charts/SkillCharts";
import {
  BOARD_SKILLS,
  BOARD_SKILL_LABELS,
  SCENARIO_CARDS,
  formatRupiah,
  type BoardSkill,
  type TeamSubmission,
} from "@/lib/data/board-cards";
import type { HybridClassroomSession } from "@/lib/store/hybrid-sessions";

type TabKey = "monitoring" | "log" | "grading" | "leaderboard" | "laporan";

function fmtTimer(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export default function FacilitatorHybridDashboardPage() {
  const [sessions, setSessions] = useState<HybridClassroomSession[]>([]);
  const [selectedCode, setSelectedCode] = useState("SKL-402");
  const [tab, setTab] = useState<TabKey>("monitoring");
  const [createOpen, setCreateOpen] = useState(false);

  // Create session form
  const [className, setClassName] = useState("Kelas B - Inovasi & Leadership");
  const [courseName, setCourseName] = useState("Pengembangan Soft Skills");
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [scenarioMode, setScenarioMode] = useState<"uniform" | "multi">("multi");
  const [defaultScenarioId, setDefaultScenarioId] = useState("mission-01");

  // Live grading panel state
  const [activeSubKey, setActiveSubKey] = useState<string>("");
  const [scores, setScores] = useState<Record<BoardSkill, number>>({
    communication: 4,
    collaboration: 3,
    leadership: 4,
    problem_solving: 5,
    creativity: 4,
  });
  const [adaptationBonus, setAdaptationBonus] = useState(15);
  const [feedback, setFeedback] = useState("Argumen kuat, pertimbangkan risiko biaya awal dan libatkan stakeholder lebih awal.");
  const [savingGrade, setSavingGrade] = useState(false);

  const loadSessions = useCallback(async () => {
    try {
      const res = await fetch("/api/hybrid/sessions", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      const list: HybridClassroomSession[] = data.sessions ?? [];
      setSessions(list);
      if (list.length && !list.some((s) => s.sessionCode === selectedCode)) {
        setSelectedCode(list[0].sessionCode);
      }
    } catch {
      // Keep last known state
    }
  }, [selectedCode]);

  useEffect(() => {
    loadSessions();
    const interval = setInterval(loadSessions, 2500);
    return () => clearInterval(interval);
  }, [loadSessions]);

  const session = sessions.find((s) => s.sessionCode === selectedCode) ?? sessions[0];

  const activeSubmission: TeamSubmission | undefined = useMemo(() => {
    if (!session?.submissions.length) return undefined;
    return (
      session.submissions.find((s) => `${s.teamId}:${s.cardCode}` === activeSubKey) ??
      session.submissions[0]
    );
  }, [session, activeSubKey]);

  useEffect(() => {
    if (activeSubmission?.grading) {
      setScores({ ...activeSubmission.grading.scores });
      setAdaptationBonus(activeSubmission.grading.adaptationBonus);
      setFeedback(activeSubmission.grading.feedback);
    }
  }, [activeSubmission?.teamId, activeSubmission?.cardCode, activeSubmission?.grading]);

  async function timerOp(op: "start" | "pause" | "add" | "reset") {
    if (!session) return;
    await fetch("/api/hybrid/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "timer_control", sessionCode: session.sessionCode, op, seconds: 300 }),
    });
    loadSessions();
  }

  async function handleCreateSession(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/hybrid/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create_session",
        className,
        courseName,
        durationMinutes: Number(durationMinutes),
        scenarioMode,
        defaultScenarioId,
      }),
    });
    const d = await res.json();
    if (res.ok && d.session) {
      toast.success(`Sesi baru dibuat: ${d.session.sessionCode}`);
      setSelectedCode(d.session.sessionCode);
      setCreateOpen(false);
      loadSessions();
    }
  }

  async function handleSaveGrade() {
    if (!session || !activeSubmission) return;
    setSavingGrade(true);
    try {
      const res = await fetch("/api/hybrid/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "grade_submission",
          sessionCode: session.sessionCode,
          teamId: activeSubmission.teamId,
          cardCode: activeSubmission.cardCode,
          scores,
          adaptationBonus: Number(adaptationBonus || 0),
          feedback,
        }),
      });
      if (res.ok) {
        toast.success(`Nilai & feedback terkirim ke ${activeSubmission.teamName}!`);
        loadSessions();
      }
    } finally {
      setSavingGrade(false);
    }
  }

  const classAverages = useMemo(() => {
    const teams = session?.teams ?? [];
    return BOARD_SKILLS.map((sk) => {
      const vals = teams.map((t) => t.skillScores[sk] ?? 0).filter((v) => v > 0);
      const avg = vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
      return { key: sk, skill: BOARD_SKILL_LABELS[sk].split(" ")[0], name: BOARD_SKILL_LABELS[sk], score: avg, value: avg };
    });
  }, [session?.teams]);

  const rankedTeams = useMemo(
    () => [...(session?.teams ?? [])].sort((a, b) => b.points - a.points),
    [session?.teams]
  );

  const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";

  return (
    <div className="space-y-5">
      {/* Top Institutional Bar + Projector Master Timer */}
      <div className="rounded-3xl skillora-gradient p-5 sm:p-6 text-white shadow-lg flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="bg-white/20 text-white border-0">
              <Radio className="h-3 w-3 animate-pulse" /> SKILLORA Institutional
            </Badge>
            <Select
              value={selectedCode}
              onChange={(e) => setSelectedCode(e.target.value)}
              className="h-7 w-32 rounded-full border-white/30 bg-white/20 text-xs font-mono font-bold text-white"
            >
              {sessions.map((s) => (
                <option key={s.sessionCode} value={s.sessionCode} className="text-[#2E1A4D]">
                  {s.sessionCode}
                </option>
              ))}
            </Select>
          </div>
          <h1 className="font-heading text-2xl font-extrabold">
            {session?.className ?? "Hybrid QR Board Monitor"}
          </h1>
          <p className="text-xs text-white/85">
            {session?.courseName} · {session?.teams.length ?? 0} kelompok aktif ·{" "}
            {session?.scenarioMode === "multi" ? "Multi-Skenario" : "Seragam"}
          </p>
        </div>

        {/* Projector-Friendly Master Timer */}
        <div className="flex flex-wrap items-center gap-2.5 rounded-2xl bg-white/15 border border-white/25 p-3 backdrop-blur-xs">
          <div className="px-2">
            <p className="text-[10px] font-bold uppercase tracking-wider text-white/75">MASTER TIMER</p>
            <p className="font-heading text-3xl font-extrabold tabular-nums leading-none">
              {fmtTimer(session?.masterRemainingSeconds ?? 0)}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {session?.masterRunning ? (
              <Button size="icon" variant="secondary" onClick={() => timerOp("pause")} title="Jeda Timer">
                <Pause className="h-4 w-4" />
              </Button>
            ) : (
              <Button size="icon" className="bg-[#2FA884] text-white hover:bg-[#248A6C]" onClick={() => timerOp("start")} title="Mulai Timer">
                <Play className="h-4 w-4" />
              </Button>
            )}
            <Button size="sm" variant="secondary" onClick={() => timerOp("add")}>+5m</Button>
            <Button size="icon" variant="ghost" className="text-white hover:bg-white/20" onClick={() => timerOp("reset")} title="Reset">
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Action Buttons & 5 Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["monitoring", "Monitoring"],
              ["log", "Timestamp Log"],
              ["grading", `Live Grading (${session?.submissions.length ?? 0})`],
              ["leaderboard", "Leaderboard"],
              ["laporan", "Laporan"],
            ] as [TabKey, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`rounded-full px-4 py-2 text-xs font-bold border transition-all cursor-pointer ${
                tab === key
                  ? "border-transparent bg-gradient-to-r from-[#7E6AE0] to-[#EC89B0] text-white shadow-sm"
                  : "border-[#DCD2F2] bg-white text-[#4E387E] hover:bg-[#F5F1FC]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          <Link href="/facilitator/qr-cards">
            <Button variant="outline" size="sm">
              <QrCode className="h-4 w-4" /> Cetak QR Kartu
            </Button>
          </Link>
          <a href={`/board-game/${session?.sessionCode || "SKL-402"}`} target="_blank" rel="noreferrer">
            <Button variant="outline" size="sm">
              <ExternalLink className="h-4 w-4" /> Papan Virtual
            </Button>
          </a>
          <a href="/board/scan" target="_blank" rel="noreferrer">
            <Button variant="secondary" size="sm">
              <ExternalLink className="h-4 w-4" /> Buka Laman Siswa
            </Button>
          </a>
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" /> Ruang Baru
          </Button>
        </div>
      </div>

      {/* TAB 1: MONITORING REAL-TIME */}
      {tab === "monitoring" && session && (
        <div className="grid lg:grid-cols-12 gap-5">
          <Card className="lg:col-span-8">
            <CardHeader>
              <CardTitle className="text-base">Status Kelompok Real-Time</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {session.teams.map((team) => {
                const sc = SCENARIO_CARDS.find((c) => c.id === team.assignedScenarioId);
                return (
                  <div
                    key={team.teamId}
                    className="rounded-xl border border-[#E2DAF4] bg-[#FAF8FE] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-heading font-extrabold text-sm text-[#2E1A4D]">
                        {team.teamName}{" "}
                        <span className="text-[11px] font-medium text-[#6C5D85]">
                          · {sc?.title ?? team.assignedScenarioId}
                        </span>
                      </p>
                      <p className="text-xs text-[#6C5D85] mt-0.5">
                        {team.members.map((m) => `${m.name} (${m.role})`).join(", ")}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={team.stage === "submitted" ? "warning" : team.stage === "graded" ? "success" : "default"}>
                        {team.activeCardLabel ?? team.stage}
                      </Badge>
                      <Badge variant="outline">Budget: {formatRupiah(team.remainingBudget)}</Badge>
                      <Badge variant={team.hasAnomaly ? "warning" : "success"}>
                        {team.hasAnomaly ? "🟡 Cek" : "🟢 Aman"}
                      </Badge>
                    </div>
                  </div>
                );
              })}
              {session.teams.length === 0 && (
                <p className="text-sm text-[#6C5D85] py-6 text-center">
                  Belum ada kelompok bergabung. Bagikan kode sesi <strong>{session.sessionCode}</strong> atau QR di samping.
                </p>
              )}
            </CardContent>
          </Card>

          <Card className="lg:col-span-4 text-center p-5 space-y-3">
            <p className="font-heading text-sm font-extrabold text-[#2E1A4D]">
              QR Login Sesi {session.sessionCode}
            </p>
            <div className="flex justify-center">
              <QrCodeImage value={`${origin}/board/scan?type=scenario&id=${session.defaultScenarioId}`} size={160} />
            </div>
            <p className="text-xs text-[#6C5D85]">
              Siswa dapat men-scan QR ini untuk langsung masuk ke papan permainan digital dan menghubungkan kelompok ke <strong>{session.sessionCode}</strong>.
            </p>
          </Card>
        </div>
      )}

      {/* TAB 2: TIMESTAMP LOG (ANTI-CURANG) */}
      {tab === "log" && session && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Linimasa Aktivitas & Verifikasi Anti-Curang</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {session.activityLogs.map((log) => (
              <div
                key={log.id}
                className={`rounded-xl border p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs ${
                  log.isAnomaly ? "border-[#F4C2CE] bg-[#FDECF0]" : "border-[#E2DAF4] bg-[#FAF8FE]"
                }`}
              >
                <div className="flex items-center gap-2">
                  {log.isAnomaly && <AlertTriangle className="h-4 w-4 text-[#DC5473]" />}
                  <span className="font-bold text-[#2E1A4D]">{log.teamName}</span>
                  <span className="text-[#5B4D78]">{log.message}</span>
                </div>
                <span className="font-mono text-[11px] text-[#7A6A94]">
                  {new Date(log.timestamp).toLocaleTimeString("id-ID")}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* TAB 3: LIVE GRADING PANEL */}
      {tab === "grading" && session && (
        <div className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 space-y-2.5">
            {session.submissions.map((sub) => {
              const key = `${sub.teamId}:${sub.cardCode}`;
              const isSelected = activeSubmission?.teamId === sub.teamId && activeSubmission?.cardCode === sub.cardCode;
              return (
                <Card
                  key={key}
                  onClick={() => setActiveSubKey(key)}
                  className={`cursor-pointer p-4 transition-all ${
                    isSelected ? "border-[#7E6AE0] ring-2 ring-[#7E6AE0]/20 bg-[#F7F4FC]" : ""
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-heading font-bold text-sm">{sub.teamName}</p>
                      <p className="text-xs text-[#6C5D85]">{sub.cardCode} · {sub.durationSeconds} dtk</p>
                    </div>
                    {sub.grading ? (
                      <Badge variant="success">Dinilai</Badge>
                    ) : sub.isAnomaly ? (
                      <Badge variant="danger">Anomali</Badge>
                    ) : (
                      <Badge variant="warning">Menunggu</Badge>
                    )}
                  </div>
                </Card>
              );
            })}
            {session.submissions.length === 0 && (
              <Card className="p-6 text-xs text-[#6C5D85] text-center">
                Belum ada jawaban kelompok yang dikirim.
              </Card>
            )}
          </div>

          <Card className="lg:col-span-8">
            {activeSubmission ? (
              <CardContent className="p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEAF9] pb-3">
                  <div>
                    <h2 className="font-heading text-lg font-extrabold text-[#2E1A4D]">
                      Panel Live Grading — {activeSubmission.teamName}
                    </h2>
                    <p className="text-xs text-[#6C5D85]">
                      Kartu {activeSubmission.cardCode} · Selisih Scan→Submit:{" "}
                      <strong>{fmtTimer(activeSubmission.durationSeconds)}</strong>
                    </p>
                  </div>
                  {activeSubmission.isAnomaly && (
                    <Badge variant="danger">
                      <AlertTriangle className="h-3.5 w-3.5" /> Anomali (&lt; 60 dtk)
                    </Badge>
                  )}
                </div>

                <div className="grid sm:grid-cols-3 gap-3 text-xs">
                  <div className="rounded-xl bg-[#F7F4FC] p-3">
                    <p className="font-bold text-[#7E6AE0]">Akar Masalah</p>
                    <p className="mt-1 text-[#3C2B5F]">{activeSubmission.answer.rootCause}</p>
                  </div>
                  <div className="rounded-xl bg-[#F7F4FC] p-3 sm:col-span-2">
                    <p className="font-bold text-[#7E6AE0]">Solusi & Alasan</p>
                    <p className="mt-1 text-[#3C2B5F]">{activeSubmission.answer.solution}</p>
                  </div>
                </div>

                {/* Sliders 1-5 for 5 Soft Skills */}
                <div className="grid sm:grid-cols-2 gap-4">
                  {BOARD_SKILLS.map((sk) => (
                    <div key={sk} className="space-y-1.5 rounded-xl border border-[#E2DAF4] p-3 bg-white">
                      <div className="flex justify-between text-xs font-bold">
                        <span className="text-[#2E1A4D]">{BOARD_SKILL_LABELS[sk]}</span>
                        <span className="text-[#7E6AE0]">{scores[sk]}/5</span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={5}
                        step={1}
                        value={scores[sk]}
                        onChange={(e) =>
                          setScores((p) => ({ ...p, [sk]: Number(e.target.value) }))
                        }
                        className="w-full accent-[#7E6AE0]"
                      />
                    </div>
                  ))}
                  <div className="space-y-1.5 rounded-xl border border-[#F2D5B8] bg-[#FFF8EC] p-3">
                    <Label className="text-xs text-[#A4670F]">Bonus Adaptasi (Surprise Card)</Label>
                    <Input
                      type="number"
                      min={0}
                      max={50}
                      value={adaptationBonus}
                      onChange={(e) => setAdaptationBonus(Number(e.target.value))}
                      className="bg-white h-9"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label>Catatan Feedback Pengajar</Label>
                  <Textarea
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    className="min-h-[84px]"
                  />
                </div>

                <Button variant="success" size="lg" onClick={handleSaveGrade} disabled={savingGrade} className="w-full sm:w-auto">
                  <CheckCircle2 className="h-4 w-4" />
                  {savingGrade ? "Mengirim..." : "Simpan Nilai & Kirim ke Siswa"}
                </Button>
              </CardContent>
            ) : (
              <CardContent className="p-8 text-center text-sm text-[#6C5D85]">
                <ClipboardCheck className="h-8 w-8 mx-auto text-[#7E6AE0] mb-2" />
                Pilih salah satu pengiriman jawaban untuk mulai menilai.
              </CardContent>
            )}
          </Card>
        </div>
      )}

      {/* TAB 4: LEADERBOARD & CLASS ANALYTICS */}
      {tab === "leaderboard" && session && (
        <div className="grid lg:grid-cols-12 gap-5">
          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Trophy className="h-5 w-5 text-[#E5A13B]" /> Live Leaderboard
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {rankedTeams.map((t, i) => (
                <div key={t.teamId} className="rounded-xl border border-[#E2DAF4] bg-[#FAF8FE] p-3.5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="font-heading text-lg font-extrabold text-[#7E6AE0] w-6">#{i + 1}</span>
                    <div>
                      <p className="font-bold text-sm">{t.teamName}</p>
                      <p className="text-[11px] text-[#6C5D85]">Budget: {formatRupiah(t.remainingBudget)}</p>
                    </div>
                  </div>
                  <Badge variant="purple">{t.points} poin</Badge>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle className="text-base">Rata-rata 5 Soft Skills Satu Kelas</CardTitle>
            </CardHeader>
            <CardContent className="grid sm:grid-cols-2 gap-4">
              <SkillRadarChart data={classAverages} height={240} />
              <SimpleBarChart data={classAverages} height={240} />
            </CardContent>
          </Card>
        </div>
      )}

      {/* TAB 5: LAPORAN */}
      {tab === "laporan" && session && (
        <Card className="p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-heading text-lg font-extrabold">Ekspor Laporan Sesi {session.sessionCode}</h2>
              <p className="text-xs text-[#6C5D85]">Berisi rekap skor rubrik, jawaban tertulis, timestamp Scan→Submit, dan penanda anomali.</p>
            </div>
            <div className="flex gap-2 no-print">
              <a href={`/api/hybrid/export?code=${encodeURIComponent(session.sessionCode)}`}>
                <Button variant="outline"><Download className="h-4 w-4" /> Ekspor CSV / Excel</Button>
              </a>
              <Button onClick={() => window.print()}><Printer className="h-4 w-4" /> Cetak / PDF</Button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-[#E2DAF4] text-[#6C5D85] uppercase">
                  <th className="py-2 pr-3">Kelompok</th>
                  <th className="py-2 pr-3">Kartu</th>
                  <th className="py-2 pr-3">Durasi</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2">Feedback</th>
                </tr>
              </thead>
              <tbody>
                {session.submissions.map((s) => (
                  <tr key={`${s.teamId}:${s.cardCode}`} className="border-b border-[#F2EDF9]">
                    <td className="py-2.5 pr-3 font-bold">{s.teamName}</td>
                    <td className="py-2.5 pr-3 font-mono">{s.cardCode}</td>
                    <td className="py-2.5 pr-3">{fmtTimer(s.durationSeconds)}</td>
                    <td className="py-2.5 pr-3">
                      <Badge variant={s.isAnomaly ? "danger" : "success"} className="text-[10px]">
                        {s.isAnomaly ? "Anomali" : "Aman"}
                      </Badge>
                    </td>
                    <td className="py-2.5 text-[#5B4D78]">{s.grading?.feedback ?? "Menunggu penilaian"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Create New Session Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen} title="Buat Ruang Kelas Hybrid Baru" description="Kode sesi & QR login dibuat otomatis untuk kelompok siswa.">
        <form onSubmit={handleCreateSession} className="space-y-4">
          <div className="space-y-1">
            <Label>Nama Kelas</Label>
            <Input value={className} onChange={(e) => setClassName(e.target.value)} required />
          </div>
          <div className="space-y-1">
            <Label>Mata Kuliah / Program</Label>
            <Input value={courseName} onChange={(e) => setCourseName(e.target.value)} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Durasi Master (Menit)</Label>
              <Input type="number" min={5} max={120} value={durationMinutes} onChange={(e) => setDurationMinutes(Number(e.target.value))} />
            </div>
            <div className="space-y-1">
              <Label>Mode Skenario</Label>
              <Select value={scenarioMode} onChange={(e) => setScenarioMode(e.target.value as "uniform" | "multi")}>
                <option value="uniform">Seragam</option>
                <option value="multi">Multi-Skenario</option>
              </Select>
            </div>
          </div>
          <div className="space-y-1">
            <Label>Scenario Card Default</Label>
            <Select value={defaultScenarioId} onChange={(e) => setDefaultScenarioId(e.target.value)}>
              {SCENARIO_CARDS.map((c) => (
                <option key={c.id} value={c.id}>{c.code} — {c.title}</option>
              ))}
            </Select>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>Batal</Button>
            <Button type="submit">Buat Sesi & QR</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
