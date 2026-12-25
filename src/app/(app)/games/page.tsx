"use client";

import { useEffect, useMemo, useState } from "react";
import { Gamepad2, Heart, Search, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import { GameCard } from "@/components/games/GameCard";
import { Input, Select } from "@/components/ui/form-controls";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/primitives";
import type { GameItem } from "@/lib/types";
import { idLabel } from "@/lib/i18n/indonesian";

const learningAreas = [
  ["Leadership", "Leadership"], ["Communication", "Communication"],
  ["Critical Thinking", "Critical Thinking"], ["Problem Solving", "Problem Solving"],
  ["Entrepreneurship", "Entrepreneurship"], ["Career Readiness", "Career Readiness"],
  ["Decision Making", "Decision Quality"], ["Teamwork", "Collaboration"],
];

export default function GameCenterPage() {
  const { user, refreshUser } = useAuth();
  const [games, setGames] = useState<GameItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [type, setType] = useState("all");
  const [difficulty, setDifficulty] = useState("all");
  const [mode, setMode] = useState("all");
  const [skill, setSkill] = useState("all");
  const [area, setArea] = useState("all");
  const [duration, setDuration] = useState("all");
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  useEffect(() => {
    fetch("/api/games")
      .then((r) => {
        if (!r.ok) throw new Error("Unable to load games");
        return r.json();
      })
      .then((data) => setGames(data.games ?? []))
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(() => {
    const set = new Set(games.map((g) => g.category));
    return Array.from(set);
  }, [games]);
  const skills = useMemo(() => Array.from(new Set(games.flatMap((game) => game.skills))).sort(), [games]);

  const filtered = useMemo(() => {
    return games.filter((g) => {
      const q = search.trim().toLowerCase();
      if (q && !`${g.title} ${g.description} ${g.skills.join(" ")}`.toLowerCase().includes(q)) return false;
      if (category !== "all" && g.category !== category) return false;
      if (type !== "all" && g.gameplayType !== type) return false;
      if (difficulty !== "all" && g.difficulty !== difficulty) return false;
      if (mode !== "all" && g.mode !== mode && g.mode !== "both") return false;
      if (skill !== "all" && !g.skills.includes(skill)) return false;
      if (area !== "all") {
        const match = learningAreas.find(([label]) => label === area)?.[1];
        if (match && g.category !== match && !g.skills.includes(match)) return false;
      }
      if (duration === "short" && g.durationMinutes > 20) return false;
      if (duration === "medium" && (g.durationMinutes <= 20 || g.durationMinutes > 40)) return false;
      if (duration === "long" && g.durationMinutes <= 40) return false;
      if (onlyFavorites && !user?.favoriteGameSlugs?.includes(g.slug)) return false;
      return true;
    });
  }, [games, search, category, type, difficulty, mode, skill, area, duration, onlyFavorites, user]);

  async function handleToggleFavorite(slug: string) {
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ toggleFavoriteGameSlug: slug }),
    });
    if (res.ok) {
      await refreshUser();
      toast.success("Updated favorites");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <Badge>
            <Sparkles className="h-3.5 w-3.5" /> 100% Digital
          </Badge>
          <h1 className="font-heading text-3xl font-extrabold text-[#2E1A4D]">Pusat Game</h1>
          <p className="text-sm text-[#6C5D85]">
            Jelajahi Quiz Battle, skenario interaktif, roleplay, dan board game untuk melatih keterampilan dunia nyata.
          </p>
        </div>
        <Button
          variant={onlyFavorites ? "default" : "outline"}
          size="sm"
          onClick={() => setOnlyFavorites((v) => !v)}
        >
          <Heart className={`h-4 w-4 ${onlyFavorites ? "fill-white" : ""}`} />
          Favorit ({user?.favoriteGameSlugs?.length ?? 0})
        </Button>
      </div>

      <div className="flex flex-wrap gap-2" aria-label="Kategori keterampilan">
        {[["all", "Semua keterampilan"], ...learningAreas.map(([label]) => [label, idLabel(label)])].map(([value, label]) => (
          <button key={value} type="button" aria-pressed={area === value} onClick={() => setArea(value)}
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${area === value ? "border-[#7E6AE0] bg-[#7E6AE0] text-white" : "border-[#E4D9F5] bg-white text-[#594477] hover:bg-[#EFEAF9]"}`}>
            {label}
          </button>
        ))}
      </div>
      {/* Filters Toolbar */}
      <div className="rounded-2xl border border-[#E2DAF4] bg-white p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 shadow-xs">
        <div className="sm:col-span-2 relative">
          <Search className="h-4 w-4 text-[#968CB0] absolute left-3.5 top-3" />
          <Input
            placeholder="Cari permainan atau skill..."
            className="pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="all">Semua kategori</option>
          {categories.map((c) => (
            <option key={c} value={c}>{idLabel(c)}</option>
          ))}
        </Select>
        <Select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="all">Semua jenis</option>
          <option value="quiz">Quiz Battle</option>
          <option value="scenario">Skenario interaktif</option>
          <option value="roleplay">Roleplay</option>
          <option value="board_game">Board Game</option>
        </Select>
        <Select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
          <option value="all">Semua level</option>
          <option value="beginner">Pemula</option>
          <option value="intermediate">Menengah</option>
          <option value="advanced">Lanjutan</option>
        </Select>
        <Select value={mode} onChange={(e) => setMode(e.target.value)}>
          <option value="all">Semua mode</option>
          <option value="individual">Individu</option>
          <option value="multiplayer">Multiplayer</option>
        </Select>
        <Select aria-label="Skill" value={skill} onChange={(e) => setSkill(e.target.value)}>
          <option value="all">Semua skill</option>
          {skills.map((item) => <option key={item} value={item}>{idLabel(item)}</option>)}
        </Select>
        <Select aria-label="Duration" value={duration} onChange={(e) => setDuration(e.target.value)}>
          <option value="all">Semua durasi</option>
          <option value="short">Hingga 20 menit</option>
          <option value="medium">21–40 menit</option>
          <option value="long">Lebih dari 40 menit</option>
        </Select>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-72 rounded-2xl bg-[#EFEAF8] animate-pulse" />
          ))}
        </div>
      ) : loadError ? (
        <div className="rounded-2xl bg-white p-6 text-sm">
          Game gagal dimuat. <button className="font-semibold text-[#7E6AE0]" onClick={() => window.location.reload()}>Coba lagi</button>
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Gamepad2 className="h-6 w-6" />}
          title="Tidak ada game yang cocok"
          description="Coba ubah pencarian atau filter."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setSearch("");
                setCategory("all");
                setType("all");
                setDifficulty("all");
                setMode("all");
                setSkill("all");
                setArea("all");
                setDuration("all");
                setOnlyFavorites(false);
              }}
            >
              Atur ulang filter
            </Button>
          }
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((game) => (
            <GameCard
              key={game.slug}
              game={game}
              isFavorite={user?.favoriteGameSlugs?.includes(game.slug)}
              onToggleFavorite={handleToggleFavorite}
            />
          ))}
        </div>
      )}
    </div>
  );
}
