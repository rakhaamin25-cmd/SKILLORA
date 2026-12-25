"use client";

import Link from "next/link";
import {
  Award,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  TrendingUp,
  Lightbulb,
  Flame,
  Clock,
  Zap,
  FileText,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/primitives";
import { SimpleBarChart, SkillRadarChart } from "@/components/charts/SkillCharts";
import type { EvaluationRecord } from "@/lib/types";

export function EvaluationResultCard({
  evaluation,
  onReplay,
}: {
  evaluation: EvaluationRecord;
  onReplay?: () => void;
}) {
  const radarData = evaluation.dimensions.map((d) => ({
    skill: d.dimension.split(" ")[0],
    score: d.score,
  }));
  const barData = evaluation.dimensions.map((d) => ({
    name: d.dimension.length > 13 ? d.dimension.slice(0, 12) + "…" : d.dimension,
    value: d.score,
  }));

  return (
    <div className="space-y-5">
      <Card className="overflow-hidden border-[#DCD2F2]">
        <div className="skillora-gradient text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2">
            <Badge className="bg-white/20 text-white border-0">
              <Sparkles className="h-3.5 w-3.5" /> Evaluasi Kompetensi Multi-Dimensi
            </Badge>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold">{evaluation.gameTitle}</h2>
            <p className="text-sm text-white/90 max-w-xl leading-relaxed">
              {evaluation.aiSummary}
            </p>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <div className="rounded-2xl bg-white/18 backdrop-blur-xs px-5 py-4 text-center border border-white/25">
              <p className="text-[11px] uppercase tracking-wider text-white/80 font-semibold">Skor Akhir</p>
              <p className="font-heading text-4xl font-extrabold">{evaluation.overallScore}</p>
              <p className="text-[11px] text-white/80">/ 100</p>
            </div>
            <div className="rounded-2xl bg-[#2FA884] px-4 py-4 text-center shadow-lg">
              <Award className="h-5 w-5 mx-auto mb-1" />
              <p className="font-heading text-xl font-extrabold">+{evaluation.xpEarned}</p>
              <p className="text-[11px] text-white/90">XP</p>
            </div>
          </div>
        </div>

        <CardContent className="p-5 sm:p-6 space-y-6">
          {/* Quiz Speed & Consistency Strip */}
          {evaluation.quizMetrics && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border border-[#E2DAF4] bg-[#F7F4FC] p-3.5">
                <p className="text-[11px] font-semibold text-[#6C5D85] flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#2FA884]" /> Akurasi
                </p>
                <p className="font-heading text-2xl font-extrabold text-[#2E1A4D] mt-0.5">
                  {evaluation.quizMetrics.accuracy}%
                </p>
                <p className="text-[10px] text-[#7A6A94]">
                  {evaluation.quizMetrics.correct} benar · {evaluation.quizMetrics.incorrect} keliru
                </p>
              </div>
              <div className="rounded-xl border border-[#E2DAF4] bg-[#FDECF3] p-3.5">
                <p className="text-[11px] font-semibold text-[#9C3560] flex items-center gap-1">
                  <Zap className="h-3.5 w-3.5 text-[#EC89B0]" /> Bonus Waktu
                </p>
                <p className="font-heading text-2xl font-extrabold text-[#9C3560] mt-0.5">
                  +{evaluation.quizMetrics.timeBonus}
                </p>
                <p className="text-[10px] text-[#784A60]">
                  {evaluation.quizMetrics.avgResponseSeconds !== undefined
                    ? `Rata-rata ${evaluation.quizMetrics.avgResponseSeconds} dtk`
                    : "Berbasis kecepatan jawab"}
                </p>
              </div>
              <div className="rounded-xl border border-[#F2D5B8] bg-[#FFF8EC] p-3.5">
                <p className="text-[11px] font-semibold text-[#A4670F] flex items-center gap-1">
                  <Flame className="h-3.5 w-3.5 text-[#E5A13B]" /> Bonus Streak
                </p>
                <p className="font-heading text-2xl font-extrabold text-[#A4670F] mt-0.5">
                  +{evaluation.quizMetrics.streakBonus}
                </p>
                <p className="text-[10px] text-[#78592A]">
                  Konsistensi maks. ×{evaluation.quizMetrics.maxStreak}
                </p>
              </div>
              <div className="rounded-xl border border-[#CBEBE1] bg-[#EFFBF6] p-3.5">
                <p className="text-[11px] font-semibold text-[#1D7A5E] flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-[#2FA884]" /> Total Poin
                </p>
                <p className="font-heading text-2xl font-extrabold text-[#1D7A5E] mt-0.5">
                  {evaluation.quizMetrics.totalPoints}
                </p>
                <p className="text-[10px] text-[#2B594A]">
                  Dasar {evaluation.quizMetrics.basePoints} + bonus
                </p>
              </div>
            </div>
          )}

          {/* Radar & Bar Chart showing true variance across competencies */}
          {evaluation.dimensions.length >= 3 && (
            <div className="grid lg:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-[#E2DAF4] bg-[#FAF8FE] p-4">
                <h3 className="font-heading text-sm font-bold text-[#2E1A4D] mb-1">
                  Peta Kompetensi (Radar)
                </h3>
                <p className="text-[11px] text-[#6C5D85] mb-2">
                  Menampilkan variasi skor tiap kompetensi secara independen
                </p>
                <SkillRadarChart data={radarData} height={240} />
              </div>
              <div className="rounded-2xl border border-[#E2DAF4] bg-[#FAF8FE] p-4">
                <h3 className="font-heading text-sm font-bold text-[#2E1A4D] mb-1">
                  Perbandingan Skor per Skill
                </h3>
                <p className="text-[11px] text-[#6C5D85] mb-2">
                  Membantu melihat kekuatan utama vs. area prioritas
                </p>
                <SimpleBarChart data={barData} height={240} color="#7E6AE0" />
              </div>
            </div>
          )}

          {/* Written Reasoning Rubric Split (Objective vs Reasoning) */}
          {evaluation.reasoningRubric && (
            <div className="rounded-2xl border border-[#DCD2F2] bg-gradient-to-r from-[#F7F4FC] to-[#FDF2F7] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <FileText className="h-4.5 w-4.5 text-[#7E6AE0]" />
                  <h3 className="font-heading text-sm font-bold text-[#2E1A4D]">
                    Evaluasi Written Reasoning (Rubrik 3 Indikator)
                  </h3>
                </div>
                <Badge variant="outline">
                  Objektif {Math.round(evaluation.reasoningRubric.objectiveWeight * 100)}% · Alasan Tertulis{" "}
                  {Math.round(evaluation.reasoningRubric.reasoningWeight * 100)}%
                </Badge>
              </div>
              <div className="grid sm:grid-cols-3 gap-3">
                {[
                  { label: "Kejelasan Argumen", value: evaluation.reasoningRubric.clarity },
                  { label: "Analisis Dampak", value: evaluation.reasoningRubric.impactAnalysis },
                  { label: "Mitigasi Risiko", value: evaluation.reasoningRubric.riskMitigation },
                ].map((ind) => (
                  <div key={ind.label} className="rounded-xl bg-white border border-[#E2DAF4] p-3 space-y-1.5">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-[#4E387E]">{ind.label}</span>
                      <span className="text-[#321652]">{ind.value}/100</span>
                    </div>
                    <Progress value={ind.value} className="h-2" />
                  </div>
                ))}
              </div>
              <div className="space-y-1 text-xs text-[#5B4D78]">
                {evaluation.reasoningRubric.notes.map((n) => (
                  <p key={n}>• {n}</p>
                ))}
              </div>
            </div>
          )}

          {/* Dimension Breakdown Cards */}
          <div className="space-y-3">
            <h3 className="font-heading text-base font-bold text-[#2E1A4D]">
              Rincian Skor & Umpan Balik per Kompetensi
            </h3>
            <div className="grid sm:grid-cols-2 gap-4">
              {evaluation.dimensions.map((d) => (
                <div key={d.dimension} className="rounded-xl border border-[#E2DAF4] bg-[#FAF8FE] p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#2E1A4D]">{d.dimension}</span>
                    <div className="flex items-center gap-2">
                      <Badge variant={d.score >= 82 ? "success" : d.score >= 65 ? "default" : "warning"}>
                        {d.level}
                      </Badge>
                      <span className="font-heading text-sm font-extrabold text-[#321652]">{d.score}</span>
                    </div>
                  </div>
                  <Progress value={d.score} />
                  {(d.objectiveScore !== undefined || d.reasoningScore !== undefined) && (
                    <div className="flex flex-wrap gap-2 text-[10px] font-semibold text-[#6C5D85]">
                      {d.objectiveScore !== undefined && (
                        <span className="rounded-md bg-white px-2 py-0.5 border border-[#E2DAF4]">
                          Objektif: {d.objectiveScore}
                        </span>
                      )}
                      {d.reasoningScore !== undefined && (
                        <span className="rounded-md bg-white px-2 py-0.5 border border-[#E2DAF4]">
                          Alasan: {d.reasoningScore}
                        </span>
                      )}
                      {d.observedCount !== undefined && d.observedCount > 0 && (
                        <span className="rounded-md bg-[#EFEAF9] px-2 py-0.5 text-[#4B3182]">
                          {d.observedCount} observasi
                        </span>
                      )}
                    </div>
                  )}
                  <p className="text-xs text-[#5B4D78] leading-relaxed">
                    {d.specificFeedback ?? d.evidence}
                  </p>
                  <p className="text-[11px] text-[#83749E]">{d.evidence}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Strengths / Growth / Recommendations */}
          <div className="grid md:grid-cols-3 gap-4">
            <Card className="bg-[#EFFBF6] border-[#C6EADE] shadow-none">
              <CardHeader className="p-4 pb-2">
                <CardTitle className="text-sm flex items-center gap-1.5 text-[#1D7A5E]">
                  <CheckCircle2 className="h-4 w-4" /> Kekuatan Utama
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0 space-y-1.5 text-xs text-[#2B594A]">
                {evaluation.strengths.map((s) => (
                  <p key={s}>• {s}</p>
                ))}
              </CardContent>
            </Card>

            <Card className="bg-[#FFF8EC] border-[#F4DFC0] shadow-none">
              <CardHeader className="p-4 pb-2">
                <CardTitle className="text-sm flex items-center gap-1.5 text-[#A4670F]">
                  <TrendingUp className="h-4 w-4" /> Area Pengembangan
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0 space-y-1.5 text-xs text-[#734A12]">
                {evaluation.developmentAreas.map((s) => (
                  <p key={s}>• {s}</p>
                ))}
              </CardContent>
            </Card>

            <Card className="bg-[#F6F3FC] border-[#DFD5F5] shadow-none">
              <CardHeader className="p-4 pb-2">
                <CardTitle className="text-sm flex items-center gap-1.5 text-[#321652]">
                  <Lightbulb className="h-4 w-4" /> Rekomendasi Latihan
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0 space-y-1.5 text-xs text-[#4C3D70]">
                {evaluation.recommendations.map((s) => (
                  <p key={s}>• {s}</p>
                ))}
              </CardContent>
            </Card>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#EFEAF9]">
            <span className="text-xs text-[#6C5D85]">
              Evaluator:{" "}
              <strong className="text-[#321652]">
                {evaluation.evaluatorType === "facilitator_reviewed"
                  ? "Ditinjau Fasilitator"
                  : evaluation.evaluatorType === "ai_assisted"
                  ? "AI-Assisted (Menunggu Tinjauan)"
                  : "Rubric Engine Multi-Dimensi"}
              </strong>
            </span>
            <div className="flex flex-wrap gap-2.5">
              {onReplay && (
                <Button variant="outline" onClick={onReplay}>
                  Main Lagi
                </Button>
              )}
              <Link href="/skills">
                <Button variant="secondary">Profil Skill Saya</Button>
              </Link>
              <Link href="/games">
                <Button>
                  Jelajahi Game Lain <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
