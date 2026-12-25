"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Clock, Trophy } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, Progress } from "@/components/ui/primitives";
import { isQuizCorrect, quizWindow } from "@/lib/quiz/engine";
import { Celebration } from "./QuizBattle";
import { ComplexQuizInput, isComplexQuestion } from "./ComplexQuizInput";
import type { GameItem, GameSession, QuizAnswer } from "@/lib/types";

export function LiveQuiz({ game, room, userId, onAnswer }: {
  game: GameItem; room: GameSession; userId?: string;
  onAnswer: (questionId: string, answer: QuizAnswer) => Promise<boolean>;
}) {
  const [now, setNow] = useState(Date.now());
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(timer);
  }, []);
  const questions = game.quizQuestions ?? [];
  if (!room.startedAt || !questions.length) return null;
  const startsIn = Math.ceil((new Date(room.startedAt).getTime() - now) / 1000);
  if (startsIn > 0) return <Card className="p-8 text-center">
    <p className="text-sm font-bold text-[#7E6AE0]">Quiz dimulai dalam</p>
    <motion.p key={startsIn} initial={{ scale: 0.7 }} animate={{ scale: 1 }}
      className="font-heading text-6xl font-extrabold text-[#321652]">{startsIn}</motion.p>
  </Card>;
  const window = quizWindow(questions, room.startedAt, now);
  const question = questions[window.index];
  if (!question || window.finished) return <Card className="p-6">Waktu Quiz selesai. Menunggu hasil akhir…</Card>;
  const selected = userId ? room.quizAnswers?.[userId]?.[question.id] : undefined;
  return <Card className="overflow-hidden p-5 sm:p-8 space-y-4">
    <div className="flex justify-between text-sm font-bold text-[#7E6AE0]">
      <span>Soal {window.index + 1} / {questions.length}</span>
      <span><Clock className="mr-1 inline h-4 w-4" />{window.remaining} dtk</span>
    </div>
    <Progress value={((window.index + 1) / questions.length) * 100} />
    <AnimatePresence mode="wait"><motion.div key={question.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
      className="space-y-4">
      <h2 className="font-heading text-xl font-bold">{question.prompt}</h2>
      {question.imageUrl && <img src={question.imageUrl} alt="Ilustrasi soal" className="max-h-64 rounded-2xl object-contain" />}
      {isComplexQuestion(question) ? <ComplexQuizInput key={question.id} question={question} disabled={busy || selected !== undefined || !userId}
        onSubmit={async (answer) => { setBusy(true); try { await onAnswer(question.id, answer); } finally { setBusy(false); } }} /> :
      <div className="grid gap-3 sm:grid-cols-2">{question.options.map((option, index) =>
        <button key={index} disabled={busy || selected !== undefined || !userId}
          onClick={async () => { setBusy(true); try { await onAnswer(question.id, index); } finally { setBusy(false); } }}
          className={`rounded-xl border p-4 text-left font-semibold ${selected !== undefined && index === question.correctIndex
            ? "border-[#2FA884] bg-[#E8F7F2]" : selected === index ? "border-red-400 bg-red-50" : "border-[#E2DAF4] hover:border-[#7E6AE0]"}`}>
          {String.fromCharCode(65 + index)}. {option}
        </button>)}</div>}
      {selected !== undefined && <p className="rounded-xl bg-[#EFEAF9] p-3 text-sm">
        <b>{isQuizCorrect(question, selected) ? "Tepat! +100 poin. " : "Belum tepat. "}</b>{question.explanation}
        {" "}Soal berikutnya muncul saat waktu habis.
      </p>}
    </motion.div></AnimatePresence>
  </Card>;
}

export function LiveLeaderboard({ room }: { room: GameSession }) {
  const ranking = [...room.participants].sort((a, b) => b.score - a.score || a.fullName.localeCompare(b.fullName));
  return <Card className="relative overflow-hidden">
    {room.status === "completed" && <Celebration />}
    <CardHeader><CardTitle className="flex items-center gap-2"><Trophy className="h-5 w-5 text-[#E5A13B]" /> Peringkat langsung</CardTitle></CardHeader>
    <CardContent className="space-y-3">
      <div className="grid grid-cols-3 gap-2">
        {ranking.slice(0, 3).map((player, index) => <motion.div layout key={player.userId}
          className="rounded-xl bg-[#EFEAF9] p-2 text-center">
          {player.avatarEmoji ? <span className="text-2xl">{player.avatarEmoji}</span> :
            <Avatar name={player.fullName} color={player.tokenColor} className="mx-auto h-9 w-9" />}
          <p className="mt-1 text-xs font-bold">#{index + 1} {player.fullName.split(" ")[0]}</p>
          <p className="text-xs text-[#6C5D85]">{player.score} poin</p>
        </motion.div>)}
      </div>
      <AnimatePresence>{ranking.map((player, index) => <motion.div layout key={player.userId}
        className="flex items-center gap-3 rounded-xl border border-[#E2DAF4] p-3">
        <b className="text-[#7E6AE0]">#{index + 1}</b>
        {player.avatarEmoji ? <span className="text-xl">{player.avatarEmoji}</span> :
          <Avatar name={player.fullName} color={player.tokenColor} className="h-8 w-8" />}
        <span className="flex-1 text-sm font-semibold">{player.fullName}</span>
        <b className="text-sm">{player.score}</b>
      </motion.div>)}</AnimatePresence>
    </CardContent>
  </Card>;
}

export function ClaimQuizResult({ room, game }: { room: GameSession; game: GameItem }) {
  const [xp, setXp] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function claim() {
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/quiz/finish", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: game.slug, roomId: room.id }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Gagal menyimpan hasil.");
      setXp(data.evaluation.xpEarned);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Gagal menyimpan hasil."); }
    finally { setBusy(false); }
  }
  return <div className="space-y-2">
    {xp === null ? <Button onClick={claim} disabled={busy}>{busy ? "Menyimpan…" : "Simpan hasil dan XP"}</Button>
      : <p className="font-bold text-[#2FA884]">Hasil tersimpan · +{xp} XP</p>}
    {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
  </div>;
}
