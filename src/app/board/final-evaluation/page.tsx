"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Award, CheckCircle2, RotateCcw, Sparkles, TrendingUp, Trophy } from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/primitives";
import { SimpleBarChart, SkillRadarChart } from "@/components/charts/SkillCharts";
import { BOARD_SKILLS, BOARD_SKILL_LABELS, formatRupiah } from "@/lib/data/board-cards";
import { useHybridBoardStore } from "@/lib/store/hybrid-board-store";

export default function BoardFinalEvaluationPage() {
  const store = useHybridBoardStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="min-h-screen bg-[#F3EFFA] p-8 animate-pulse" />;
  }

  const entries = BOARD_SKILLS.map((sk) => ({
    key: sk,
    label: BOARD_SKILL_LABELS[sk],
    score: store.skillScores[sk] ?? 0,
    count: store.skillCounts[sk] ?? 0,
  }));

  const sorted = [...entries].sort((a, b) => b.score - a.score);
  const strongest = sorted[0];
  const weakest = sorted[sorted.length - 1];
  const overall = entries.length
    ? Math.round(entries.reduce((s, e) => s + e.score, 0) / entries.length)
    : 0;

  const radarData = entries.map((e) => ({ skill: e.label.split(" ")[0], score: e.score }));
  const barData = entries.map((e) => ({ name: e.label.split(" ")[0], value: e.score }));

  const feedbacks = store.completedChallenges.filter((c) => c.feedback);

  return (
    <div className="min-h-screen py-6 px-4">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <BrandLogo showTagline href="/board/scan" />
          <div className="flex gap-2">
            <Link href="/board/scan">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4" /> Kembali ke Papan
              </Button>
            </Link>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => store.resetBoardSession()}
            >
              <RotateCcw className="h-4 w-4" /> Sesi Baru
            </Button>
          </div>
        </div>

        <Card className="overflow-hidden border-[#DCD2F2]">
          <div className="skillora-gradient p-6 sm:p-8 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-2">
              <Badge className="bg-white/20 text-white border-0">
                <Trophy className="h-3.5 w-3.5" /> FINISH · LEVEL UP!
              </Badge>
              <h1 className="font-heading text-3xl font-extrabold">
                Evaluasi Akhir Hybrid Board Game
              </h1>
              <p className="text-sm text-white/90">
                Kelompok: <strong>{store.teamName || "Kelompok Anda"}</strong> · Misi:{" "}
                <strong>{store.activeMission?.title ?? "Sustainable Campus"}</strong> · Sisa Anggaran:{" "}
                <strong>{formatRupiah(store.remainingBudget)}</strong>
              </p>
            </div>
            <div className="flex gap-3">
              <div className="rounded-2xl bg-white/18 px-5 py-3 text-center border border-white/25">
                <p className="text-[10px] font-bold uppercase text-white/80">Skor Rata-rata</p>
                <p className="font-heading text-3xl font-extrabold">{overall}</p>
              </div>
              <div className="rounded-2xl bg-[#2FA884] px-5 py-3 text-center shadow-lg">
                <p className="text-[10px] font-bold uppercase text-white/85">Total Poin</p>
                <p className="font-heading text-3xl font-extrabold">{store.points}</p>
              </div>
            </div>
          </div>

          <CardContent className="p-6 space-y-6">
            <div className="grid lg:grid-cols-2 gap-5">
              <div className="rounded-2xl border border-[#E2DAF4] bg-[#FAF8FE] p-4">
                <h2 className="font-heading text-sm font-bold text-[#2E1A4D] mb-1">
                  Profil Radar 5 Soft Skills
                </h2>
                <SkillRadarChart data={radarData} height={260} />
              </div>
              <div className="rounded-2xl border border-[#E2DAF4] bg-[#FAF8FE] p-4">
                <h2 className="font-heading text-sm font-bold text-[#2E1A4D] mb-1">
                  Perbandingan Skor per Kompetensi
                </h2>
                <SimpleBarChart data={barData} height={260} />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {entries.map((e) => (
                <div key={e.key} className="rounded-xl border border-[#E2DAF4] bg-white p-3.5 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="truncate">{e.label}</span>
                    <span className="text-[#321652]">{e.score}</span>
                  </div>
                  <Progress value={e.score} className="h-2" />
                  <p className="text-[10px] text-[#7A6A94]">{e.count} observasi</p>
                </div>
              ))}
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <Card className="bg-[#EFFBF6] border-[#C6EADE] shadow-none">
                <CardHeader className="p-4 pb-2">
                  <CardTitle className="text-sm text-[#1D7A5E] flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4" /> Kekuatan Utama
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-0 text-xs text-[#2B594A] leading-relaxed">
                  <strong>{strongest?.label} ({strongest?.score}/100)</strong> menonjol sepanjang simulasi Hybrid QR. Pertahankan kualitas ini untuk mendukung kolaborasi tim pada tantangan berikutnya.
                </CardContent>
              </Card>

              <Card className="bg-[#FFF8EC] border-[#F4DFC0] shadow-none">
                <CardHeader className="p-4 pb-2">
                  <CardTitle className="text-sm text-[#A4670F] flex items-center gap-1.5">
                    <TrendingUp className="h-4 w-4" /> Area yang Perlu Ditingkatkan
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-0 text-xs text-[#734A12] leading-relaxed">
                  <strong>{weakest?.label} ({weakest?.score}/100)</strong> menjadi prioritas latihan berikutnya. Coba ulangi Challenge Card terkait atau praktikkan simulasi digital di Game Center SKILLORA.
                </CardContent>
              </Card>
            </div>

            {feedbacks.length > 0 && (
              <div className="rounded-2xl border border-[#DCD2F2] bg-[#F7F4FC] p-4 space-y-2.5">
                <p className="text-xs font-extrabold uppercase text-[#7E6AE0] flex items-center gap-1.5">
                  <Award className="h-4 w-4" /> Catatan Feedback Pengajar
                </p>
                {feedbacks.map((f) => (
                  <div key={f.cardCode} className="rounded-xl bg-white p-3 text-xs border border-[#E2DAF4]">
                    <p className="font-bold text-[#321652]">{f.cardCode} — {f.title} ({f.score}/100)</p>
                    <p className="text-[#5B4D78] mt-0.5">{f.feedback}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap justify-between items-center gap-3 pt-2 border-t border-[#EFEAF9]">
              <p className="text-xs text-[#6C5D85] flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[#7E6AE0]" />
                {store.completedChallenges.length} tantangan selesai · Bonus adaptasi +{store.adaptationBonus} poin
              </p>
              <Link href="/dashboard">
                <Button>Buka Dashboard SKILLORA</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
