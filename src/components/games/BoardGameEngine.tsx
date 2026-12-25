"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Dice5, Flag, GitBranch, Sparkles, Trophy, Users, Zap } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/form-controls";
import { EvaluationResultCard } from "@/components/evaluation/EvaluationResultCard";
import { useAuth } from "@/components/providers/AuthProvider";
import { Spinning3DDice } from "@/components/board/Spinning3DDice";
import type { BoardCard, EvaluationDimension, EvaluationRecord, GameItem } from "@/lib/types";

const SPACE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Flag,
  Zap,
  Users,
  GitBranch,
  Sparkles,
  Trophy,
};

export function BoardGameEngine({ game }: { game: GameItem }) {
  const { user, refreshUser } = useAuth();
  const board = game.boardGame!;
  const [position, setPosition] = useState(0);
  const [score, setScore] = useState(0);
  const [turns, setTurns] = useState(0);
  const [rolling, setRolling] = useState(false);
  const [rollCount, setRollCount] = useState(0);
  const [lastRoll, setLastRoll] = useState<number | null>(null);
  const [activeCard, setActiveCard] = useState<BoardCard | null>(null);
  const [justification, setJustification] = useState("");
  const [log, setLog] = useState<string[]>(["Welcome to Career Journey! Roll the digital dice to begin."]);
  const [signals, setSignals] = useState<Partial<Record<EvaluationDimension, number[]>>>({});
  const [reasonings, setReasonings] = useState<string[]>([]);
  const [evaluation, setEvaluation] = useState<EvaluationRecord | null>(null);

  const finished = position >= board.spaces.length - 1;

  function handleRoll() {
    if (rolling || activeCard || finished) return;
    const dice = Math.floor(Math.random() * 4) + 1;
    setLastRoll(dice);
    setRollCount((c) => c + 1);
    setRolling(true);
    setTimeout(() => {
      const nextPos = Math.min(board.spaces.length - 1, position + dice);
      const space = board.spaces[nextPos];
      setPosition(nextPos);
      setTurns((t) => t + 1);
      setLog((prev) => [`Rolled ${dice} → Landed on ${space.label} (Space ${nextPos})`, ...prev]);

      if (space.type === "finish") {
        setScore((s) => s + 30);
        toast.success("You reached the Finish Milestone! Click Finish & Evaluate.");
      } else if (space.type !== "start") {
        const matching = board.cards.filter((c) => c.type === space.type);
        const pool = matching.length ? matching : board.cards;
        const picked = pool[Math.floor(Math.random() * pool.length)];
        setActiveCard(picked);
      }
      setRolling(false);
    }, 920);
  }

  function handleChooseOption(optionId: string) {
    if (!activeCard) return;
    const opt = activeCard.options.find((o) => o.id === optionId);
    if (!opt) return;
    const bonus = justification.trim().length >= 12 ? 8 : 0;
    setScore((s) => s + opt.points + bonus);
    const dim = opt.skill;
    const normalizedScore = Math.min(96, Math.round((opt.points / 28) * 90) + (bonus ? 6 : 0));
    setSignals((prev) => ({
      ...prev,
      [dim]: [...(prev[dim] ?? []), normalizedScore],
    }));
    if (justification.trim()) {
      setReasonings((prev) => [...prev, justification.trim()]);
    }
    setLog((prev) => [
      `Card "${activeCard.title}": ${opt.outcome} (+${opt.points + bonus} pts)`,
      ...prev,
    ]);
    setJustification("");
    setActiveCard(null);
    toast.success(`+${opt.points + bonus} competency pts!`);
  }

  async function handleCompleteEvaluation() {
    const res = await fetch("/api/ai/evaluate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        gameSlug: game.slug,
        rawDimensionSignals: signals,
        reasoningSamples: reasonings,
        resourceScore: Math.min(95, Math.max(58, Math.round(score * 0.75 + 30))),
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setEvaluation(data.evaluation);
      await refreshUser();
    }
  }

  if (evaluation) {
    return (
      <EvaluationResultCard
        evaluation={evaluation}
        onReplay={() => {
          setEvaluation(null);
          setPosition(0);
          setScore(0);
          setTurns(0);
          setLastRoll(null);
          setActiveCard(null);
          setSignals({});
          setReasonings([]);
          setLog(["New game started! Roll the dice."]);
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Control Header */}
      <Card className="skillora-gradient text-white">
        <CardContent className="p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Badge className="bg-white/20 text-white border-0 mb-1.5">100% Digital Virtual Board Game</Badge>
            <h2 className="font-heading text-2xl font-extrabold">{game.title}</h2>
            <p className="text-xs text-white/85">Space {position} / {board.spaces.length - 1} · Turn {turns} · Score: {score} pts</p>
          </div>

          <div className="flex items-center gap-3">
            <Spinning3DDice
              value={lastRoll ?? 1}
              rolling={rolling}
              rollCount={rollCount}
              size={46}
              onClick={handleRoll}
              disabled={rolling || Boolean(activeCard) || finished}
              showImpactBurst={rollCount > 0}
            />
            {finished ? (
              <Button size="lg" className="bg-[#2FA884] hover:bg-[#1E8164] text-white" onClick={handleCompleteEvaluation}>
                <Trophy className="h-4 w-4" /> View Final Evaluation
              </Button>
            ) : (
              <Button
                size="lg"
                disabled={rolling || Boolean(activeCard)}
                onClick={handleRoll}
                className="bg-white text-[#321652] hover:bg-[#EFEAF9]"
              >
                <Dice5 className={`h-5 w-5 ${rolling ? "animate-spin" : ""}`} />
                {rolling ? "Rolling..." : activeCard ? "Answer Card First" : "Roll Digital Dice"}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Visual 18-Space Digital Board */}
        <Card className="lg:col-span-8">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Career Journey Virtual Board</CardTitle>
            <CardDescription>Click Roll Digital Dice to advance your animated player token</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
              {board.spaces.map((space) => {
                const Icon = SPACE_ICONS[space.icon] ?? Sparkles;
                const isHere = position === space.index;
                const passed = position > space.index;
                return (
                  <div
                    key={space.index}
                    className={`relative rounded-2xl border p-3 flex flex-col justify-between min-h-[96px] transition-all ${
                      isHere
                        ? "border-[#7E6AE0] bg-[#F1ECFA] ring-2 ring-[#7E6AE0]/30 shadow-md scale-[1.03]"
                        : passed
                        ? "border-[#CBEBE1] bg-[#F4FCF9]"
                        : "border-[#E2DAF4] bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-[#8A80A5]">#{space.index}</span>
                      <div
                        className="flex h-6 w-6 items-center justify-center rounded-lg text-white"
                        style={{ backgroundColor: space.color }}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </div>
                    </div>
                    <p className="font-heading text-xs font-bold text-[#2E1A4D] leading-tight mt-2">{space.label}</p>
                    {isHere && (
                      <motion.div
                        layoutId="player-token"
                        className="absolute -top-2 -right-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#7E6AE0] border-2 border-white text-[10px] font-extrabold text-white shadow-lg"
                      >
                        {(user?.fullName ?? "P")[0]}
                      </motion.div>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Active Card + Live Turn Feed */}
        <div className="lg:col-span-4 space-y-4">
          {activeCard ? (
            <Card className="border-[#7E6AE0] ring-2 ring-[#7E6AE0]/15">
              <CardHeader className="pb-3 bg-[#F6F3FC] rounded-t-2xl">
                <Badge className="w-fit capitalize">{activeCard.type.replace("_", " ")}</Badge>
                <CardTitle className="text-lg pt-1">{activeCard.title}</CardTitle>
                <CardDescription className="text-[#3C3257]">{activeCard.prompt}</CardDescription>
              </CardHeader>
              <CardContent className="p-4 space-y-3">
                <Textarea
                  value={justification}
                  onChange={(e) => setJustification(e.target.value)}
                  placeholder="Optional: explain your reasoning (+8 bonus competency pts)..."
                  className="min-h-[70px] text-xs"
                />
                <div className="space-y-2">
                  {activeCard.options.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleChooseOption(opt.id)}
                      className="w-full rounded-xl border border-[#DCD2F2] bg-white p-3 text-left text-xs font-semibold text-[#2E1A4D] hover:border-[#7E6AE0] hover:bg-[#FAF7FF] transition-all cursor-pointer"
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="bg-[#FAF7FF] border-dashed border-[#D6C8F2]">
              <CardContent className="p-6 text-center space-y-2">
                <Dice5 className="h-8 w-8 text-[#7E6AE0] mx-auto" />
                <p className="font-heading font-bold text-sm">
                  {finished ? "Journey Completed!" : "Ready for your next roll"}
                </p>
                <p className="text-xs text-[#6C5D85]">
                  {finished
                    ? "Collect your personalized rubric evaluation report."
                    : "Roll the dice to draw your next Skill Challenge, Team Mission, or Career Decision card."}
                </p>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Turn Feed</CardTitle>
            </CardHeader>
            <CardContent className="max-h-56 overflow-y-auto space-y-2">
              {log.map((entry, idx) => (
                <p key={idx} className="text-xs text-[#5D5378] border-b border-[#F4F0FA] pb-2 last:border-0">
                  {entry}
                </p>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
