"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, Clock, Layers, Play, Star, Target, Users } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { GameItem } from "@/lib/types";
import { idLabel } from "@/lib/i18n/indonesian";

export default function GameDetailPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const [game, setGame] = useState<GameItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [creatingRoom, setCreatingRoom] = useState(false);

  useEffect(() => {
    fetch(`/api/games/${params.slug}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setGame(d?.game ?? null))
      .finally(() => setLoading(false));
  }, [params.slug]);

  async function handleStartMultiplayer() {
    if (!game) return;
    setCreatingRoom(true);
    try {
      const res = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gameSlug: game.slug,
          title: `${game.title} — Squad Session`,
          mode: "multiplayer",
          maxParticipants: Math.max(4, game.maxPlayers),
          durationMinutes: game.durationMinutes,
          teamCount: 2,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not create room");
        return;
      }
      toast.success(`Room ${data.session.roomCode} created!`);
      router.push(`/multiplayer/${data.session.id}`);
    } finally {
      setCreatingRoom(false);
    }
  }

  if (loading) {
    return <div className="h-96 rounded-3xl bg-[#EFEAF8] animate-pulse" />;
  }

  if (!game) {
    return (
      <Card className="p-10 text-center space-y-3">
        <h2 className="font-heading text-xl font-bold">Game tidak ditemukan</h2>
        <Link href="/games">
          <Button variant="outline">Kembali ke Pusat Game</Button>
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Link href="/games" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6C5D85] hover:text-[#321652]">
        <ArrowLeft className="h-4 w-4" /> Kembali ke Pusat Game
      </Link>

      <div className={`rounded-3xl bg-gradient-to-br ${game.accentGradient} p-6 sm:p-10 text-white shadow-xl`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap gap-2">
              <Badge className="bg-white/20 text-white border-0">{idLabel(game.category)}</Badge>
              <Badge className="bg-white/20 text-white border-0 capitalize">{idLabel(game.gameplayType)}</Badge>
              <Badge className="bg-white/20 text-white border-0 capitalize">{idLabel(game.difficulty)}</Badge>
            </div>
            <h1 className="font-heading text-3xl sm:text-4xl font-extrabold">{game.title}</h1>
            <p className="text-white/90 text-sm sm:text-base leading-relaxed">{game.description}</p>
            <div className="flex flex-wrap items-center gap-5 pt-2 text-xs font-semibold text-white/90">
              <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" /> {game.durationMinutes} menit</span>
              <span className="flex items-center gap-1.5"><Users className="h-4 w-4" /> {game.minPlayers}–{game.maxPlayers} pemain</span>
              <span className="flex items-center gap-1.5"><Star className="h-4 w-4 fill-[#FFD166] text-[#FFD166]" /> {game.averageRating} ({game.playsCount.toLocaleString()} dimainkan)</span>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 shrink-0 sm:min-w-[210px]">
            {game.mode !== "multiplayer" && <Link href={`/play/${game.slug}`}>
              <Button size="lg" className="w-full bg-white text-[#2E1A4D] hover:bg-[#EFEAF9]">
                <Play className="h-4 w-4" /> Mulai Bermain
              </Button>
            </Link>}
            {(game.mode === "multiplayer" || game.mode === "both") && (
              <Button
                size="lg"
                variant="ghost"
                disabled={creatingRoom}
                onClick={handleStartMultiplayer}
                className="w-full bg-white/15 text-white hover:bg-white/25 border border-white/25"
              >
                <Users className="h-4 w-4" />
                {creatingRoom ? "Membuat ruang..." : "Buat Ruang Multiplayer"}
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Target className="h-4.5 w-4.5 text-[#7E6AE0]" /> Tujuan Belajar
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-sm text-[#5D5378]">
            {game.learningObjectives.map((obj) => (
              <div key={obj} className="flex gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#2FA884] shrink-0 mt-0.5" />
                <span>{obj}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Layers className="h-4.5 w-4.5 text-[#7E6AE0]" /> Cara Bermain
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-sm text-[#5D5378]">
            {game.instructions.map((step, i) => (
              <div key={step} className="flex gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EFEAF9] text-[11px] font-bold text-[#321652]">
                  {i + 1}
                </span>
                <span>{step}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Skill & Rubrik Evaluasi</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {game.skills.map((s) => (
                <Badge key={s}>{idLabel(s)}</Badge>
              ))}
            </div>
            <div className="space-y-2 pt-2 border-t border-[#EFEAF9]">
              {game.rubric.map((c) => (
                <div key={c.id} className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#2E1A4D]">{c.dimension}</span>
                  <span className="text-[#6C5D85]">{c.weight}% weight</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
