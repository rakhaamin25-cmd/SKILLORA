"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ScenarioEngine } from "@/components/games/ScenarioEngine";
import { RoleplayEngine } from "@/components/games/RoleplayEngine";
import { BoardGameEngine } from "@/components/games/BoardGameEngine";
import { QuizBattle } from "@/components/games/QuizBattle";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { GameItem } from "@/lib/types";

export default function PlayGamePage() {
  const params = useParams<{ slug: string }>();
  const [game, setGame] = useState<GameItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/games/${params.slug}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setGame(d?.game ?? null))
      .finally(() => setLoading(false));
  }, [params.slug]);

  if (loading) {
    return <div className="h-[520px] rounded-3xl bg-[#EFEAF8] animate-pulse" />;
  }

  if (!game) {
    return (
      <Card className="p-10 text-center space-y-4">
        <h2 className="font-heading text-xl font-bold">Simulation not found</h2>
        <Link href="/games">
          <Button variant="outline">Back to Game Center</Button>
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Link href={`/games/${game.slug}`} className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6C5D85] hover:text-[#321652]">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to {game.title} details
      </Link>

      {game.gameplayType === "quiz" ? <QuizBattle key={game.slug} game={game} /> : game.gameplayType === "roleplay" && game.roleplay ? (
        <RoleplayEngine game={game} />
      ) : game.gameplayType === "board_game" && game.boardGame ? (
        <BoardGameEngine game={game} />
      ) : (
        <ScenarioEngine game={game} />
      )}
    </div>
  );
}
