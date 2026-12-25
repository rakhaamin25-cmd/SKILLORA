"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Mic, MicOff, Send, Sparkles, UserCheck } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/form-controls";
import { EvaluationResultCard } from "@/components/evaluation/EvaluationResultCard";
import { useAuth } from "@/components/providers/AuthProvider";
import type { ChatMessage, EvaluationRecord, GameDifficulty, GameItem } from "@/lib/types";

export function RoleplayEngine({ game }: { game: GameItem }) {
  const { user, refreshUser } = useAuth();
  const char = game.roleplay!;
  const [started, setStarted] = useState(false);
  const [jobRole, setJobRole] = useState(char.suggestedRoles[0] ?? "Product Designer Intern");
  const [difficulty, setDifficulty] = useState<GameDifficulty>("intermediate");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [providerUsed, setProviderUsed] = useState<string>("fallback");
  const [signals, setSignals] = useState<{
    clarity: number[];
    relevance: number[];
    structure: number[];
    professionalism: number[];
  }>({ clarity: [], relevance: [], structure: [], professionalism: [] });
  const [evaluation, setEvaluation] = useState<EvaluationRecord | null>(null);
  const [evaluating, setEvaluating] = useState(false);
  const [listening, setListening] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  function startSession() {
    setMessages([
      {
        id: "opening",
        sender: "character",
        senderName: char.name,
        content: char.openingMessage,
        timestamp: new Date().toISOString(),
        coachingNote: "Start with a crisp 2–3 sentence intro linking your background to this specific role.",
      },
    ]);
    setStarted(true);
  }

  function handleVoiceToggle() {
    const SpeechRec =
      typeof window !== "undefined"
        ? (window as unknown as { SpeechRecognition?: new () => any; webkitSpeechRecognition?: new () => any })
            .SpeechRecognition ||
          (window as unknown as { webkitSpeechRecognition?: new () => any }).webkitSpeechRecognition
        : undefined;
    if (!SpeechRec) {
      toast.info("Voice dictation isn't supported in this browser—type your answer directly.");
      return;
    }
    const recognition = new SpeechRec();
    recognition.lang = "id-ID";
    recognition.interimResults = false;
    setListening(true);
    recognition.onresult = (event: { results: { transcript: string }[][] }) => {
      const transcript = event.results?.[0]?.[0]?.transcript ?? "";
      setDraft((prev) => `${prev} ${transcript}`.trim());
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
  }

  async function sendMessage(e?: React.FormEvent) {
    e?.preventDefault();
    const content = draft.trim();
    if (!content || sending) return;

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      sender: "user",
      senderName: user?.fullName ?? "You",
      content,
      timestamp: new Date().toISOString(),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setDraft("");
    setSending(true);

    try {
      const res = await fetch("/api/ai/roleplay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gameSlug: game.slug,
          jobRole,
          difficulty,
          messages: nextHistory,
          userMessage: content,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to get response");
        return;
      }
      setProviderUsed(data.providerUsed);
      setSignals((prev) => ({
        clarity: [...prev.clarity, data.dimensionSignals.clarity],
        relevance: [...prev.relevance, data.dimensionSignals.relevance],
        structure: [...prev.structure, data.dimensionSignals.structure],
        professionalism: [...prev.professionalism, data.dimensionSignals.professionalism],
      }));
      setMessages((prev) => [
        ...prev,
        {
          id: `c_${Date.now()}`,
          sender: "character",
          senderName: char.name,
          content: data.reply,
          timestamp: new Date().toISOString(),
          coachingNote: data.coachingNote,
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  async function finishAndEvaluate() {
    const userAnswers = messages.filter((m) => m.sender === "user").map((m) => m.content);
    if (userAnswers.length < 2) {
      toast.info("Respond to at least 2 interview questions before evaluating.");
      return;
    }
    setEvaluating(true);
    try {
      const res = await fetch("/api/ai/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gameSlug: game.slug,
          rawDimensionSignals: {
            Communication: signals.clarity,
            "Critical Thinking": signals.relevance,
            Reflection: signals.structure,
            "Decision Quality": signals.professionalism,
          },
          reasoningSamples: userAnswers,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Evaluation failed");
        return;
      }
      setEvaluation(data.evaluation);
      await refreshUser();
      toast.success(`Interview evaluated! +${data.evaluation.xpEarned} XP`);
    } finally {
      setEvaluating(false);
    }
  }

  if (evaluation) {
    return (
      <EvaluationResultCard
        evaluation={evaluation}
        onReplay={() => {
          setEvaluation(null);
          setStarted(false);
          setMessages([]);
          setSignals({ clarity: [], relevance: [], structure: [], professionalism: [] });
        }}
      />
    );
  }

  if (!started) {
    return (
      <Card className="overflow-hidden border-[#DDD0F6]">
        <div className={`bg-gradient-to-br ${game.accentGradient} p-7 sm:p-10 text-white`}>
          <Badge className="bg-white/20 text-white border-0 mb-3">AI Roleplay Simulation</Badge>
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 text-4xl">
              {char.avatarEmoji}
            </div>
            <div>
              <h2 className="font-heading text-3xl font-extrabold">{game.title}</h2>
              <p className="text-sm text-white/90">Interviewer: {char.name} · {char.role}</p>
            </div>
          </div>
        </div>
        <CardContent className="p-6 sm:p-8 space-y-6">
          <div className="rounded-2xl bg-[#FAF7FF] border border-[#EAE0F9] p-5 space-y-2">
            <p className="text-xs font-bold uppercase text-[#7E6AE0]">Character Profile & Objectives</p>
            <p className="text-sm text-[#352B4D]">{char.personality}</p>
            <ul className="text-xs text-[#5D5378] space-y-1 pt-1">
              {char.objectives.map((obj) => (
                <li key={obj} className="flex gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-[#2FA884] shrink-0 mt-0.5" /> {obj}</li>
              ))}
            </ul>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Target Job Position</Label>
              <Select value={jobRole} onChange={(e) => setJobRole(e.target.value)}>
                {char.suggestedRoles.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Interview Difficulty</Label>
              <Select value={difficulty} onChange={(e) => setDifficulty(e.target.value as GameDifficulty)}>
                <option value="beginner">Beginner (Supportive)</option>
                <option value="intermediate">Intermediate (Balanced Probing)</option>
                <option value="advanced">Advanced (High-Bar Trade-offs)</option>
              </Select>
            </div>
          </div>

          <Button size="lg" onClick={startSession}>
            <UserCheck className="h-4 w-4" /> Enter Interview Room
          </Button>
        </CardContent>
      </Card>
    );
  }

  const userTurns = messages.filter((m) => m.sender === "user").length;

  return (
    <div className="grid lg:grid-cols-12 gap-6">
      {/* Main Chat Panel */}
      <Card className="lg:col-span-8 flex flex-col h-[620px]">
        <CardHeader className="border-b border-[#F2EDF9] flex-row items-center justify-between py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFEAF9] text-xl">
              {char.avatarEmoji}
            </div>
            <div>
              <CardTitle className="text-base">{char.name}</CardTitle>
              <CardDescription className="text-xs">{char.role} · {jobRole}</CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-[10px]">
              Engine: {providerUsed === "fallback" ? "Adaptive Fallback" : providerUsed.toUpperCase()}
            </Badge>
            <Button size="sm" variant="success" onClick={finishAndEvaluate} disabled={evaluating || userTurns < 2}>
              {evaluating ? "Scoring..." : "Finish & Evaluate"}
            </Button>
          </div>
        </CardHeader>

        <CardContent className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#F5F2FB]">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-xs ${
                  msg.sender === "user"
                    ? "bg-[#7E6AE0] text-white rounded-br-sm"
                    : "bg-white border border-[#E2DAF4] text-[#2E1A4D] rounded-bl-sm"
                }`}
              >
                <p className="text-[10px] font-bold opacity-75 mb-1">{msg.senderName}</p>
                <p>{msg.content}</p>
              </div>
              {msg.coachingNote && (
                <p className="mt-1.5 max-w-[85%] rounded-lg bg-[#FFF6E6] border border-[#F6DFB5] px-3 py-1.5 text-[11px] text-[#80520E] flex items-center gap-1.5">
                  <Sparkles className="h-3 w-3 shrink-0 text-[#E5A13B]" />
                  <span><strong>Coach Tip:</strong> {msg.coachingNote}</span>
                </p>
              )}
            </div>
          ))}
          {sending && (
            <div className="flex items-center gap-2 text-xs text-[#6C5D85]">
              <span className="h-2 w-2 rounded-full bg-[#7E6AE0] animate-bounce" />
              {char.name} is thinking...
            </div>
          )}
          <div ref={bottomRef} />
        </CardContent>

        <form onSubmit={sendMessage} className="border-t border-[#F2EDF9] p-3.5 bg-white flex items-center gap-2">
          <Button type="button" size="icon" variant={listening ? "destructive" : "outline"} onClick={handleVoiceToggle} title="Optional voice input">
            {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </Button>
          <Input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Write your realistic interview answer (STAR structure helps!)..."
            disabled={sending}
          />
          <Button type="submit" disabled={sending || !draft.trim()}>
            <Send className="h-4 w-4" /> Send
          </Button>
        </form>
      </Card>

      {/* Side Coaching & Progress */}
      <Card className="lg:col-span-4 h-fit">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Live Evaluation Focus</CardTitle>
          <CardDescription>Turn {userTurns} completed · Aim for 3–5 rich answers</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {char.evaluationFocus.map((dim) => (
              <Badge key={dim}>{dim}</Badge>
            ))}
          </div>
          <div className="rounded-xl bg-[#F6F3FC] p-4 space-y-2 text-xs text-[#4C3D70]">
            <p className="font-bold text-[#321652]">STAR Answer Reminder</p>
            <p><strong>S</strong>ituation — Set the context briefly.</p>
            <p><strong>T</strong>ask — Explain the goal or friction.</p>
            <p><strong>A</strong>ction — Highlight what <em>you</em> did.</p>
            <p><strong>R</strong>esult — Share the outcome or lesson learned.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
