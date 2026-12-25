"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Flame, Play, Sparkles, XCircle, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/primitives";
import { CircularTimer, GameSessionTopBar, LiveRubricCard } from "@/components/games/GamePlayChrome";
import { EvaluationResultCard } from "@/components/evaluation/EvaluationResultCard";
import { isQuizCorrect, scoreQuizDetailed } from "@/lib/quiz/engine";
import { useAuth } from "@/components/providers/AuthProvider";
import { ComplexQuizInput, isComplexQuestion } from "./ComplexQuizInput";
import type { EvaluationDimension, EvaluationRecord, GameItem, QuizAnswer } from "@/lib/types";

export function Celebration() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: 20 }, (_, index) => (
        <motion.span
          key={index}
          className="absolute top-0 h-2 w-2 rounded-sm"
          style={{
            left: `${(index * 37) % 100}%`,
            background: ["#FFD166", "#A799EB", "#2FA884", "#F28AB2"][index % 4],
          }}
          initial={{ y: -20, rotate: 0, opacity: 1 }}
          animate={{ y: 280, rotate: 360, opacity: 0 }}
          transition={{ duration: 1.5, delay: (index % 5) * 0.08 }}
        />
      ))}
    </div>
  );
}

export function QuizBattle({ game }: { game: GameItem }) {
  const { user, refreshUser } = useAuth();
  const questions = game.quizQuestions ?? [];
  const totalQuizSeconds = useMemo(
    () => questions.reduce((sum, q) => sum + q.seconds, 0) || 250,
    [questions]
  );

  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<QuizAnswer | null>(null);
  const [answers, setAnswers] = useState<Record<string, QuizAnswer>>({});
  const [timings, setTimings] = useState<Record<string, number>>({});
  const [questionStartedAt, setQuestionStartedAt] = useState(0);
  const [remaining, setRemaining] = useState(0);
  const [result, setResult] = useState<EvaluationRecord | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [deadline, setDeadline] = useState(0);

  const question = questions[index];
  const liveAnswers = useMemo(
    () => (question && selected !== null ? { ...answers, [question.id]: selected } : answers),
    [answers, question, selected]
  );
  const liveDetailed = useMemo(
    () => scoreQuizDetailed(questions.slice(0, index + (selected !== null ? 1 : 0)), liveAnswers, timings, game.xpPerCorrect ?? 20),
    [questions, index, selected, liveAnswers, timings, game.xpPerCorrect]
  );

  const liveRubricItems = useMemo(() => {
    const dims = game.rubric.map((c) => c.dimension);
    return dims.map((dim: EvaluationDimension) => {
      const sigs = liveDetailed.dimensionSignals[dim] ?? [];
      const avg = sigs.length ? Math.round(sigs.reduce((a, b) => a + b, 0) / sigs.length) : 0;
      return { dimension: dim, score: avg, count: sigs.length };
    });
  }, [game.rubric, liveDetailed.dimensionSignals]);

  useEffect(() => {
    if (!started || !question || selected !== null || result || !deadline) return;
    setRemaining(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
    const timer = setInterval(() => {
      const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(seconds);
      if (!seconds) {
        setTimings((prev) => ({ ...prev, [question.id]: question.seconds }));
        setSelected(-1);
        clearInterval(timer);
      }
    }, 200);
    return () => clearInterval(timer);
  }, [started, question, selected, result, deadline]);

  function selectAnswer(choice: QuizAnswer) {
    if (selected !== null || !question) return;
    const elapsed = Math.max(0.5, Math.min(question.seconds, Math.round((Date.now() - questionStartedAt) / 100) / 10));
    setTimings((prev) => ({ ...prev, [question.id]: elapsed }));
    setSelected(choice);
  }

  async function next() {
    if (!question || selected === null) return;
    const updatedAnswers = { ...answers, [question.id]: selected };
    if (index < questions.length - 1) {
      setAnswers(updatedAnswers);
      setIndex(index + 1);
      setSelected(null);
      const now = Date.now();
      setQuestionStartedAt(now);
      setDeadline(now + questions[index + 1].seconds * 1000);
      return;
    }
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/quiz/finish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: game.slug, answers: updatedAnswers, timings }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Hasil gagal disimpan.");
      setAnswers(updatedAnswers);
      setResult(data.evaluation);
      await refreshUser();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Hasil gagal disimpan.");
    } finally {
      setBusy(false);
    }
  }

  function replay() {
    setStarted(false);
    setIndex(0);
    setSelected(null);
    setAnswers({});
    setTimings({});
    setResult(null);
    setError("");
  }

  if (!questions.length) return <Card className="p-6">Belum ada soal untuk permainan ini.</Card>;

  if (result) {
    return (
      <div className="relative">
        <Celebration />
        <EvaluationResultCard evaluation={result} onReplay={replay} />
      </div>
    );
  }

  if (!started) {
    return (
      <div className="space-y-5">
        <GameSessionTopBar
          sessionLabel={`${questions.length} Soal Berwaktu`}
          remainingSeconds={totalQuizSeconds}
          totalSeconds={totalQuizSeconds}
          playerName={user?.fullName ?? "Pemain"}
          teamLabel="Quiz Battle Arena"
        />
        <Card className="p-7 sm:p-10 space-y-5 border-[#DDD2F5]">
          <Badge variant="purple" className="w-fit">
            <Sparkles className="h-3.5 w-3.5" /> MULTI-DIMENSIONAL QUIZ BATTLE
          </Badge>
          <h1 className="font-heading text-3xl font-extrabold text-[#2E1A4D]">{game.title}</h1>
          <p className="text-sm text-[#6C5D85] max-w-2xl leading-relaxed">{game.description}</p>
          <div className="grid sm:grid-cols-3 gap-3 text-xs">
            <div className="rounded-xl bg-[#F6F3FC] border border-[#E2DAF4] p-3.5">
              <p className="font-bold text-[#321652]">Pemetaan Kompetensi</p>
              <p className="text-[#6C5D85] mt-1">Setiap soal mengukur skill spesifik secara independen (bukan rata-rata seragam).</p>
            </div>
            <div className="rounded-xl bg-[#FDECF3] border border-[#F5CBE0] p-3.5">
              <p className="font-bold text-[#9C3560]">Bonus Kecepatan</p>
              <p className="text-[#784A60] mt-1">Jawab tepat lebih cepat untuk meraih hingga +50 poin bonus waktu per soal.</p>
            </div>
            <div className="rounded-xl bg-[#FFF6E6] border border-[#F5DDB5] p-3.5">
              <p className="font-bold text-[#A4670F]">Bonus Konsistensi</p>
              <p className="text-[#78592A] mt-1">Jawaban tepat beruntun membangun Streak Bonus hingga +60 poin.</p>
            </div>
          </div>
          <Button
            size="lg"
            onClick={() => {
              const now = Date.now();
              setQuestionStartedAt(now);
              setDeadline(now + question.seconds * 1000);
              setStarted(true);
            }}
          >
            <Play className="h-4 w-4" /> Mulai Quiz Battle
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-12 gap-5 items-start">
      <Card className="lg:col-span-8 relative overflow-hidden p-5 sm:p-7 space-y-5 border-[#E2DAF4]">
        {selected !== null && isQuizCorrect(question, selected) && <Celebration />}

        {/* Top Quiz Bar with Circular Timer */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Badge>Soal {index + 1} / {questions.length}</Badge>
              {question.competency && (
                <Badge variant="pink">{question.competency}</Badge>
              )}
            </div>
            <div className="flex items-center gap-3 text-xs font-bold text-[#6C5D85]">
              <span className="inline-flex items-center gap-1 text-[#7E6AE0]">
                <Zap className="h-3.5 w-3.5" /> {liveDetailed.metrics.totalPoints} poin
              </span>
              <span className="inline-flex items-center gap-1 text-[#E5A13B]">
                <Flame className="h-3.5 w-3.5" /> Streak ×{liveDetailed.metrics.maxStreak}
              </span>
            </div>
          </div>
          <CircularTimer remainingSeconds={remaining} totalSeconds={question.seconds} size={74} />
        </div>

        <Progress value={((index + (selected !== null ? 1 : 0)) / questions.length) * 100} />

        <AnimatePresence mode="wait">
          <motion.div
            key={question.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="space-y-4"
          >
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#2E1A4D]">
              {question.prompt}
            </h2>
            {question.imageUrl && (
              <img src={question.imageUrl} alt="Ilustrasi soal" className="max-h-64 rounded-2xl object-contain" />
            )}
            {isComplexQuestion(question) ? (
              <ComplexQuizInput
                key={question.id}
                question={question}
                disabled={selected !== null}
                onSubmit={selectAnswer}
              />
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {question.options.map((option, i) => {
                  const correct = selected !== null && i === question.correctIndex;
                  const wrong = selected === i && !correct;
                  return (
                    <motion.button
                      key={i}
                      type="button"
                      disabled={selected !== null}
                      whileTap={selected === null ? { scale: 0.98 } : undefined}
                      animate={wrong ? { x: [0, -5, 5, -3, 0] } : { x: 0 }}
                      onClick={() => selectAnswer(i)}
                      className={`rounded-2xl border p-4 text-left font-semibold transition-all cursor-pointer ${
                        correct
                          ? "border-[#2FA884] bg-[#E8F7F2] text-[#1D7A5E]"
                          : wrong
                          ? "border-[#DC5473] bg-[#FDECF0] text-[#9E2E49]"
                          : "border-[#E2DAF4] bg-[#FAF8FE] hover:border-[#7E6AE0] hover:bg-white"
                      }`}
                    >
                      <span className="mr-2 font-extrabold text-[#7E6AE0]">
                        {String.fromCharCode(65 + i)}.
                      </span>
                      {option}
                    </motion.button>
                  );
                })}
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {selected !== null && (
          <div className="space-y-3 rounded-2xl bg-[#F6F3FC] border border-[#E2DAF4] p-4">
            <p className="flex items-center gap-2 font-bold text-[#2E1A4D]">
              {isQuizCorrect(question, selected) ? (
                <CheckCircle2 className="h-5 w-5 text-[#2FA884]" />
              ) : (
                <XCircle className="h-5 w-5 text-[#DC5473]" />
              )}
              {selected === -1
                ? "Waktu habis"
                : isQuizCorrect(question, selected)
                ? `Tepat! Waktu respons ${timings[question.id] ?? 0} dtk`
                : "Belum tepat — pelajari alasannya"}
            </p>
            <p className="text-sm text-[#54466F]">{question.explanation}</p>
            <Button disabled={busy} onClick={next}>
              {busy ? "Menyimpan..." : index === questions.length - 1 ? "Lihat Hasil & Profil Skill" : "Soal Berikutnya"}
            </Button>
          </div>
        )}
        {error && <p role="alert" className="text-sm text-[#AE3150]">{error}</p>}
      </Card>

      {/* Right Live Competency Rubric Panel */}
      <div className="lg:col-span-4 space-y-4">
        <LiveRubricCard
          title="Live Skor per Kompetensi"
          subtitle="Setiap kompetensi dihitung dari soal yang relevan"
          items={liveRubricItems}
        />
        <Card className="p-4 bg-[#FFF8EC] border-[#F2D5B8]">
          <p className="text-xs font-extrabold text-[#A4670F]">Statistik Berjalan</p>
          <div className="grid grid-cols-3 gap-2 mt-2 text-center">
            <div className="rounded-lg bg-white p-2">
              <p className="text-[10px] text-[#6C5D85]">Benar</p>
              <p className="font-heading text-lg font-extrabold text-[#2FA884]">{liveDetailed.metrics.correct}</p>
            </div>
            <div className="rounded-lg bg-white p-2">
              <p className="text-[10px] text-[#6C5D85]">Speed +</p>
              <p className="font-heading text-lg font-extrabold text-[#7E6AE0]">{liveDetailed.metrics.timeBonus}</p>
            </div>
            <div className="rounded-lg bg-white p-2">
              <p className="text-[10px] text-[#6C5D85]">Streak +</p>
              <p className="font-heading text-lg font-extrabold text-[#E5A13B]">{liveDetailed.metrics.streakBonus}</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
