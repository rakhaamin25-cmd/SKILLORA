"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Flame,
  Gamepad2,
  Play,
  Sparkles,
  Target,
  Trophy,
  Users,
  Zap,
} from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/primitives";
import { SkillRadarChart } from "@/components/charts/SkillCharts";
import { GameCard } from "@/components/games/GameCard";
import { calculateLevel, formatRelativeTime } from "@/lib/utils";
import { SKILL_LABELS } from "@/lib/data/rubrics";
import { idLabel } from "@/lib/i18n/indonesian";
import type { AchievementBadge, DevelopmentGoal, EvaluationRecord, GameItem, SkillProfileSnapshot } from "@/lib/types";

export default function StudentDashboardPage() {
  const { user } = useAuth();
  const [games, setGames] = useState<GameItem[]>([]);
  const [evaluations, setEvaluations] = useState<EvaluationRecord[]>([]);
  const [profile, setProfile] = useState<SkillProfileSnapshot | null>(null);
  const [goals, setGoals] = useState<DevelopmentGoal[]>([]);
  const [achievements, setAchievements] = useState<AchievementBadge[]>([]);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState<{ xp: number; streakDays: number } | null>(null);
  const [resumeSlug, setResumeSlug] = useState<string | null>(null);

  useEffect(() => {
    if (!user?.id) return;
    try {
      const draft = JSON.parse(localStorage.getItem(`skillora-quiz-progress:${user.id}`) ?? "null");
      setResumeSlug(draft?.slug ?? null);
    } catch { setResumeSlug(null); }
  }, [user?.id]);

  useEffect(() => {
    Promise.all([
      fetch("/api/games").then((r) => r.json()),
      fetch("/api/evaluations?scope=mine").then((r) => r.json()),
      fetch("/api/skills").then((r) => r.json()),
    ])
      .then(([gData, eData, sData]) => {
        setGames(gData.games ?? []);
        setEvaluations(eData.evaluations ?? []);
        setProfile(sData.profile ?? null);
        setGoals(sData.goals ?? []);
        setAchievements(sData.achievements ?? []);
        setProgress(sData.progress ?? null);
      })
      .finally(() => setLoading(false));
  }, []);

  const xp = progress?.xp ?? user?.xp ?? 0;
  const levelInfo = calculateLevel(xp);
  const weakest = profile ? Object.entries(profile.skills).sort((a, b) => a[1] - b[1])[0]?.[0] : undefined;
  const recommended = [...games].sort((a, b) => {
    const label = weakest ? SKILL_LABELS[weakest] : "";
    return Number(b.skills.includes(label)) - Number(a.skills.includes(label));
  });
  const quizzes = games.filter((game) => game.gameplayType === "quiz");
  const daily = quizzes.length ? quizzes[Math.floor(Date.now() / 86400000) % quizzes.length] : null;
  const resume = games.find((game) => game.slug === resumeSlug);
  const radarData = profile
    ? [
        { skill: "Comm.", score: profile.skills.communication },
        { skill: "Collab.", score: profile.skills.collaboration },
        { skill: "Lead.", score: profile.skills.leadership },
        { skill: "Critical", score: profile.skills.critical_thinking },
        { skill: "Problem", score: profile.skills.problem_solving },
        { skill: "Decision", score: profile.skills.decision_making },
      ]
    : [];

  return (
    <div className="space-y-6">
      {/* Greeting Banner */}
      <div className="rounded-3xl skillora-gradient p-6 sm:p-8 text-white relative overflow-hidden shadow-[0_18px_40px_-16px_rgba(68,34,127,0.4)]">
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#A799EB]/25 blur-3xl" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <Badge className="bg-white/15 text-white border-0 backdrop-blur-xs">
              <Sparkles className="h-3.5 w-3.5" /> Level {levelInfo.level} · {levelInfo.title}
            </Badge>
            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold">
              Selamat datang, {user?.fullName?.split(" ")[0] ?? "Pelajar"}!
            </h1>
            <p className="text-sm text-white/85">
              Siap berlatih lagi? {weakest ? `Fokus pengembanganmu saat ini adalah ${idLabel(SKILL_LABELS[weakest] ?? weakest)}.` : "Pilih tantangan untuk mulai belajar."}
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link href="/games">
                <Button className="bg-white text-[#321652] hover:bg-[#EFEAF9] shadow-md">
                  <Play className="h-4 w-4" /> Jelajahi Pusat Game
                </Button>
              </Link>
              <Link href="/multiplayer">
                <Button variant="ghost" className="bg-white/15 text-white hover:bg-white/25 border border-white/20">
                  <Users className="h-4 w-4" /> Gabung Ruang
                </Button>
              </Link>
            </div>
          </div>
          <div className="w-full lg:w-72 rounded-2xl bg-white/12 backdrop-blur-sm border border-white/20 p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span>XP menuju Level {levelInfo.level + 1}</span>
              <span>{levelInfo.progressPercent}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-white/20 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#FFD166]"
                style={{ width: `${levelInfo.progressPercent}%` }}
              />
            </div>
            <p className="text-[11px] text-white/80">
              {levelInfo.currentLevelXp} / {levelInfo.nextLevelXp} XP · total {xp} XP
            </p>
          </div>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Game Selesai", value: evaluations.length, icon: Gamepad2, color: "text-[#7E6AE0] bg-[#EFEAF9]" },
          { label: "Total XP", value: `${xp.toLocaleString()} XP`, icon: Zap, color: "text-[#2FA884] bg-[#E8F7F2]" },
          { label: "Level Saat Ini", value: `Lv. ${levelInfo.level}`, icon: Trophy, color: "text-[#A4670F] bg-[#FFF6E6]" },
          { label: "Hari Berturut", value: `${progress?.streakDays ?? user?.streakDays ?? 1} hari`, icon: Flame, color: "text-[#DC5473] bg-[#FDECF0]" },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label}>
              <CardContent className="p-5 flex items-center gap-3.5">
                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${stat.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-medium text-[#6C5D85]">{stat.label}</p>
                  <p className="font-heading text-xl font-extrabold text-[#2E1A4D]">{stat.value}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {(daily || resume) && <div className="grid gap-4 md:grid-cols-2">
        {daily && <Card className="p-5"><Badge>Tantangan Harian</Badge>
          <h2 className="mt-2 font-heading text-lg font-bold">{daily.title}</h2>
          <p className="text-sm text-[#6C5D85]">Latihan Quiz Battle pilihan hari ini.</p>
          <Link href={`/play/${daily.slug}`} className="mt-3 inline-block text-sm font-bold text-[#7E6AE0]">Mulai tantangan →</Link>
        </Card>}
        {resume && <Card className="p-5"><Badge>Lanjutkan Belajar</Badge>
          <h2 className="mt-2 font-heading text-lg font-bold">{resume.title}</h2>
          <Link href={`/play/${resume.slug}`} className="mt-3 inline-block text-sm font-bold text-[#7E6AE0]">Lanjutkan quiz →</Link>
        </Card>}
      </div>}

      {/* Radar + Current Missions / Activities */}
      <div className="grid lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5">
          <CardHeader className="pb-2 flex-row items-center justify-between">
            <div>
              <CardTitle>Ringkasan Profil Skill</CardTitle>
              <CardDescription>Diperbarui dari simulasi dan asesmen</CardDescription>
            </div>
            <Link href="/skills" className="text-xs font-semibold text-[#7E6AE0] hover:underline">
              Profil Lengkap
            </Link>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="h-64 rounded-xl bg-[#F4F0FA] animate-pulse" />
            ) : (
              <SkillRadarChart data={radarData} height={260} />
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader className="pb-3 flex-row items-center justify-between">
            <div>
              <CardTitle>Target Aktif</CardTitle>
              <CardDescription>Rencana pengembangan pribadi</CardDescription>
            </div>
            <Link href="/development-plan" className="text-xs font-semibold text-[#7E6AE0] hover:underline">
              Kelola
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {goals.slice(0, 3).map((g) => (
              <div key={g.id} className="rounded-xl border border-[#E2DAF4] bg-[#F5F2FB] p-3.5 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Target className="h-4 w-4 text-[#7E6AE0] shrink-0" />
                    <p className="text-sm font-bold text-[#2E1A4D] line-clamp-1">{g.title}</p>
                  </div>
                  <Badge variant="outline" className="text-[10px] shrink-0">
                    {SKILL_LABELS[g.targetSkill] ?? g.targetSkill}
                  </Badge>
                </div>
                <div className="flex items-center gap-2">
                  <Progress value={Math.round((g.currentScore / g.targetScore) * 100)} />
                  <span className="text-xs font-bold text-[#321652] whitespace-nowrap">
                    {g.currentScore}/{g.targetScore}
                  </span>
                </div>
              </div>
            ))}
            {goals.length === 0 && (
              <p className="text-sm text-[#6C5D85] py-6 text-center">No active goals yet. Create one in Development Plan!</p>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader className="pb-3">
              <CardTitle>Aktivitas Terbaru</CardTitle>
            <CardDescription>Misi yang sudah dinilai</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {evaluations.slice(0, 4).map((ev) => (
              <Link
                key={ev.id}
                href="/history"
                className="flex items-center justify-between rounded-xl border border-[#EFEAF9] p-3 hover:bg-[#FAF7FF] transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#2E1A4D] truncate">{ev.gameTitle}</p>
                  <p className="text-[11px] text-[#7A7094]">{formatRelativeTime(ev.completedAt)}</p>
                </div>
                <Badge variant={ev.overallScore >= 80 ? "success" : "default"}>{ev.overallScore}</Badge>
              </Link>
            ))}
            {evaluations.length === 0 && (
              <p className="text-xs text-[#6C5D85]">Complete your first simulation to see results here.</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recommended Games */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-heading text-xl font-bold text-[#2E1A4D]">Rekomendasi Game</h2>
            <p className="text-sm text-[#6C5D85]">Dipilih berdasarkan fokus pengembangan skillmu.</p>
          </div>
          <Link href="/games" className="text-sm font-semibold text-[#7E6AE0] hover:underline flex items-center gap-1">
            Semua Game <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {recommended.slice(0, 3).map((game) => (
            <GameCard key={game.slug} game={game} isFavorite={user?.favoriteGameSlugs?.includes(game.slug)} />
          ))}
        </div>
      </section>

      {/* Badges Preview */}
      <Card>
        <CardHeader className="pb-3 flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5 text-[#E5A13B]" /> Achievement Badges
            </CardTitle>
            <CardDescription>Earned through consistent practice, teamwork, and reflection</CardDescription>
          </div>
          <Link href="/achievements" className="text-xs font-semibold text-[#7E6AE0] hover:underline">
            View All
          </Link>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {achievements.map((badge) => (
              <div
                key={badge.id}
                className={`rounded-xl border p-3 text-center space-y-1.5 transition-all ${
                  badge.unlocked
                    ? "border-[#DFD1FA] bg-[#FAF7FF]"
                    : "border-[#EFEBF5] bg-[#F7F6FA] opacity-60"
                }`}
              >
                <div className={`mx-auto flex h-9 w-9 items-center justify-center rounded-full ${badge.unlocked ? "bg-[#7E6AE0] text-white" : "bg-[#DFDAE8] text-[#7A7094]"}`}>
                  <Award className="h-4.5 w-4.5" />
                </div>
                <p className="text-xs font-bold text-[#2E1A4D] line-clamp-1">{badge.title}</p>
                <p className="text-[10px] text-[#6C5D85]">{badge.unlocked ? `+${badge.xpBonus} XP` : `${badge.progress}%`}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
