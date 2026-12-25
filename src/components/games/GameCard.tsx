"use client";

import Link from "next/link";
import {
  Briefcase,
  Clock,
  Compass,
  Dice5,
  Heart,
  Leaf,
  MessageSquareHeart,
  Play,
  Rocket,
  ShieldAlert,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { GameItem } from "@/lib/types";
import { cn } from "@/lib/utils";
import { idLabel } from "@/lib/i18n/indonesian";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Leaf,
  Briefcase,
  MessageSquareHeart,
  Rocket,
  ShieldAlert,
  Dice5,
  Compass,
  Sparkles,
};

const TYPE_LABEL: Record<string, string> = {
  scenario: "Skenario Interaktif",
  roleplay: "Roleplay",
  board_game: "Board Game",
  quiz: "Quiz Battle",
};

export function GameCard({
  game,
  isFavorite = false,
  onToggleFavorite,
}: {
  game: GameItem;
  isFavorite?: boolean;
  onToggleFavorite?: (slug: string) => void;
}) {
  const Icon = ICONS[game.iconName] ?? Sparkles;

  return (
    <Card className="overflow-hidden flex flex-col group transition-all duration-300 hover:-translate-y-1 hover:border-[#C5AEEB] hover:shadow-[0_18px_38px_-14px_rgba(68,34,127,0.18)]">
      <div className={`skillora-sheen relative h-36 bg-gradient-to-br ${game.accentGradient} p-5 flex flex-col justify-between text-white overflow-hidden`}>
        {game.coverImageUrl && <><img src={game.coverImageUrl} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
          <div className="absolute inset-0 bg-black/45" /></>}
        <div className="relative flex items-start justify-between gap-2">
          <Badge className="bg-white/20 text-white border-0 backdrop-blur-xs text-[11px]">
            {TYPE_LABEL[game.gameplayType] ?? game.gameplayType}
          </Badge>
          {onToggleFavorite && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                onToggleFavorite(game.slug);
              }}
              aria-label="Toggle favorite"
              className="rounded-full bg-white/15 p-1.5 backdrop-blur-xs hover:bg-white/30 transition-colors cursor-pointer"
            >
              <Heart className={cn("h-4 w-4", isFavorite ? "fill-[#FFD166] text-[#FFD166]" : "text-white")} />
            </button>
          )}
        </div>
        <div className="relative flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-xs transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-105">
            <Icon className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h3 className="font-heading text-lg font-extrabold truncate">{game.title}</h3>
            <p className="text-[11px] text-white/85 capitalize">
              {idLabel(game.category)} · {idLabel(game.difficulty)}
            </p>
          </div>
        </div>
      </div>

      <CardContent className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <p className="text-sm text-[#5D5378] line-clamp-2 leading-relaxed">{game.subtitle}</p>
          <div className="flex flex-wrap gap-1.5">
            {game.skills.slice(0, 3).map((skill) => (
              <Badge key={skill} variant="neutral" className="text-[11px]">
                {idLabel(skill)}
              </Badge>
            ))}
          </div>
        </div>

        <div className="space-y-3 pt-2 border-t border-[#F3EEF9]">
          <div className="flex items-center justify-between text-xs text-[#6C5D85]">
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-[#7E6AE0]" /> {game.durationMinutes} min
            </span>
            <span className="flex items-center gap-1 capitalize">
              <Users className="h-3.5 w-3.5 text-[#2FA884]" />
              {game.maxPlayers} pemain
            </span>
          </div>
          <p className="flex items-center gap-1 text-xs font-semibold text-[#7E6AE0]">
            <Zap className="h-3.5 w-3.5" /> {game.gameplayType === "quiz" ? `Hingga ${(game.quizQuestions?.length ?? 0) * (game.xpPerCorrect ?? 20)} XP` : "XP sesuai hasil"}
          </p>
          <div className="grid grid-cols-2 gap-2">
            <Link href={`/games/${game.slug}`}>
              <Button variant="outline" size="sm" className="w-full">
                Detail
              </Button>
            </Link>
            <Link href={game.mode === "multiplayer" ? `/games/${game.slug}` : `/play/${game.slug}`}>
              <Button size="sm" className="w-full">
                <Play className="h-3.5 w-3.5" /> {game.mode === "multiplayer" ? "Buka ruang" : "Main"}
              </Button>
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
