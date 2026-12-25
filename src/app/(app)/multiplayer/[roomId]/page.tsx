"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Copy,
  Dice5,
  Play,
  Radio,
  Send,
  Square,
  Trophy,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, Progress } from "@/components/ui/primitives";
import { Input, Select, Textarea } from "@/components/ui/form-controls";
import type { GameItem, GameSession } from "@/lib/types";
import { ClaimQuizResult, LiveLeaderboard, LiveQuiz } from "@/components/games/LiveQuiz";
import { createSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { PLAYER_AVATARS } from "@/lib/quiz/avatars";

const ROLE_OPTIONS = [
  "Incident Commander",
  "Comms Lead",
  "Product Strategist",
  "Operations Lead",
  "Growth Analyst",
  "Team Lead",
];

export default function MultiplayerRoomPage() {
  const params = useParams<{ roomId: string }>();
  const { user } = useAuth();
  const [room, setRoom] = useState<GameSession | null>(null);
  const [game, setGame] = useState<GameItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [chatText, setChatText] = useState("");
  const [submissionText, setSubmissionText] = useState("");
  const [choiceReasoning, setChoiceReasoning] = useState("");
  const [remainingSec, setRemainingSec] = useState<number | null>(null);

  const fetchRoom = useCallback(async () => {
    const res = await fetch(`/api/sessions/${params.roomId}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setRoom(data.session);
      setGame(data.game);
    }
    setLoading(false);
  }, [params.roomId]);

  useEffect(() => {
    fetchRoom();
    const interval = setInterval(fetchRoom, isSupabaseConfigured() ? 10000 : 2500);
    return () => clearInterval(interval);
  }, [fetchRoom]);

  useEffect(() => {
    if (!room?.id) return;
    const client = createSupabaseBrowserClient();
    if (!client) return;
    const channel = client.channel(`skillora-room:${room.id}`)
      .on("broadcast", { event: "changed" }, () => { void fetchRoom(); })
      .subscribe();
    return () => { void client.removeChannel(channel); };
  }, [room?.id, fetchRoom]);

  useEffect(() => {
    if (!room?.endsAt || room.status !== "active") {
      setRemainingSec(null);
      return;
    }
    const tick = () => {
      const diff = Math.max(0, Math.floor((new Date(room.endsAt!).getTime() - Date.now()) / 1000));
      setRemainingSec(diff);
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [room?.endsAt, room?.status]);

  async function dispatch(action: string, extra: Record<string, unknown> = {}) {
    if (!room) return false;
    const res = await fetch(`/api/sessions/${room.id}/action`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, ...extra }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Action failed");
      return false;
    }
    setRoom(data.session);
    return true;
  }

  async function ensureJoined() {
    if (!room || !user) return;
    await fetch("/api/sessions/join", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ roomCode: room.roomCode }),
    });
    toast.success("Joined room!");
    fetchRoom();
  }

  if (loading) return <div className="h-96 rounded-3xl bg-[#EFEAF8] animate-pulse" />;
  if (!room) {
    return (
      <Card className="p-10 text-center space-y-4">
        <h2 className="font-heading text-xl font-bold">Room not found</h2>
        <Link href="/multiplayer"><Button variant="outline">Back to Multiplayer Hub</Button></Link>
      </Card>
    );
  }

  const me = room.participants.find((p) => p.userId === user?.id);
  const isHostOrStaff =
    room.hostId === user?.id || user?.role === "facilitator" || user?.role === "super_admin";
  const currentStage = game?.scenario?.stages.find((s) => s.id === room.currentStageId) ?? game?.scenario?.stages[0];

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  return (
    <div className="space-y-5">
      <Link href="/multiplayer" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6C5D85] hover:text-[#321652]">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Multiplayer Hub
      </Link>

      {/* Top Status Bar */}
      <Card className="skillora-gradient text-white">
        <CardContent className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="bg-white/20 text-white border-0">
                <Radio className="h-3 w-3 animate-pulse" /> {room.status.toUpperCase()}
              </Badge>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(room.roomCode);
                  toast.success(`Copied room code ${room.roomCode}`);
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-0.5 text-xs font-mono font-bold tracking-widest hover:bg-white/30 cursor-pointer"
              >
                {room.roomCode} <Copy className="h-3 w-3" />
              </button>
              {remainingSec !== null && (
                <Badge className="bg-[#E5A13B] text-white border-0">
                  <Clock className="h-3 w-3" /> {formatTimer(remainingSec)}
                </Badge>
              )}
            </div>
            <h1 className="font-heading text-2xl font-extrabold">{room.title}</h1>
            <p className="text-xs text-white/85">{room.gameTitle} · Host: {room.hostName} · Live sync active</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!me && room.status !== "completed" && (
              <Button className="bg-[#2FA884] hover:bg-[#1E8164] text-white" onClick={ensureJoined}>
                Join This Room
              </Button>
            )}
            {me && room.status === "waiting" && (
              <Button
                className={me.isReady ? "bg-[#2FA884] text-white" : "bg-white text-[#321652]"}
                onClick={() => dispatch("toggle_ready")}
              >
                <CheckCircle2 className="h-4 w-4" />
                {me.isReady ? "Siap!" : "Tandai Siap"}
              </Button>
            )}
            {isHostOrStaff && room.status === "waiting" && (
              <Button className="bg-white text-[#321652] hover:bg-[#EFEAF9]" onClick={() => dispatch("start_game")}>
                <Play className="h-4 w-4" /> Mulai Game
              </Button>
            )}
            {isHostOrStaff && room.status === "active" && (
              <Button variant="destructive" onClick={() => dispatch("end_game")}>
                <Square className="h-4 w-4" /> End Session
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Main Split View */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Left: Live Gameplay / Waiting Lobby / Final Results */}
        <div className="lg:col-span-8 space-y-5">
          {room.status === "waiting" && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-[#7E6AE0]" /> Lobi & Pembagian Peran
                </CardTitle>
                <CardDescription>Bagikan kode <strong>{room.roomCode}</strong> kepada tim sebelum mulai.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {me && (
                  <div className="grid sm:grid-cols-2 gap-3 rounded-xl bg-[#FAF7FF] border border-[#E6DCF8] p-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-[#321652]">Peranmu</label>
                      <Select
                        value={me.assignedRole || "Team Lead"}
                        onChange={(e) => dispatch("assign_role", { roleName: e.target.value })}
                      >
                        {ROLE_OPTIONS.map((r) => (
                          <option key={r} value={r}>{r}</option>
                        ))}
                      </Select>
                    </div>
                    {room.teams.length > 0 && (
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-[#321652]">Timmu</label>
                        <Select
                          value={me.teamId || room.teams[0]?.id}
                          onChange={(e) => dispatch("assign_team", { teamId: e.target.value })}
                        >
                          {room.teams.map((t) => (
                            <option key={t.id} value={t.id}>{t.name}</option>
                          ))}
                        </Select>
                      </div>
                    )}
                    <div className="space-y-2 sm:col-span-2">
                      <p className="text-xs font-bold text-[#321652]">Pilih avatar</p>
                      <div className="flex flex-wrap gap-2">{PLAYER_AVATARS.map((avatar) => <button key={avatar}
                        type="button" aria-label={`Avatar ${avatar}`} aria-pressed={me.avatarEmoji === avatar}
                        onClick={() => dispatch("select_avatar", { avatar })}
                        className={`rounded-lg border p-2 text-xl ${me.avatarEmoji === avatar ? "border-[#7E6AE0] bg-[#EFEAF9]" : "border-[#E2DAF4] bg-white"}`}>{avatar}</button>)}</div>
                    </div>
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-3">
                  {room.participants.map((p) => {
                    const team = room.teams.find((t) => t.id === p.teamId);
                    return (
                      <div key={p.userId} className="flex items-center justify-between rounded-xl border border-[#E2DAF4] p-3.5 bg-white">
                        <div className="flex items-center gap-3 min-w-0">
                          {p.avatarEmoji ? <span className="text-2xl">{p.avatarEmoji}</span> : <Avatar name={p.fullName} color={p.tokenColor} />}
                          <div className="min-w-0">
                            <p className="text-sm font-bold truncate">{p.fullName}</p>
                            <p className="text-[11px] text-[#6C5D85] truncate">
                              {p.assignedRole} {team ? `· ${team.name}` : ""}
                            </p>
                          </div>
                        </div>
                        <Badge variant={p.isReady ? "success" : "warning"}>
                          {p.isReady ? "Siap" : "Menunggu"}
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {room.status === "active" && game?.gameplayType === "board_game" && game.boardGame && (
            <Card>
              <CardHeader className="flex-row items-center justify-between">
                <div>
                  <CardTitle>Live Career Journey Board</CardTitle>
                  <CardDescription>
                    {room.lastDiceRoll ? `Last roll: ${room.lastDiceRoll}` : "Roll the digital dice to advance your token"}
                  </CardDescription>
                </div>
                <Button onClick={() => dispatch("roll_dice")} disabled={Boolean(room.activeCard) || !me}>
                  <Dice5 className="h-4 w-4" /> Roll Dice
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {game.boardGame.spaces.map((sp) => {
                    const tokens = room.participants.filter((p) => (p.position ?? 0) === sp.index);
                    return (
                      <div key={sp.index} className="rounded-xl border border-[#E2DAF4] bg-[#F5F2FB] p-2.5 min-h-[78px] flex flex-col justify-between">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-[#8A80A5]">#{sp.index}</span>
                          <div className="flex -space-x-1">
                            {tokens.map((t) => (
                              <span key={t.userId} className="h-4.5 w-4.5 rounded-full border border-white text-[8px] font-bold text-white flex items-center justify-center" style={{ background: t.tokenColor }} title={t.fullName}>
                                {t.fullName[0]}
                              </span>
                            ))}
                          </div>
                        </div>
                        <p className="text-[11px] font-bold text-[#2E1A4D] leading-tight">{sp.label}</p>
                      </div>
                    );
                  })}
                </div>

                {room.activeCard && (
                  <div className="rounded-2xl border border-[#7E6AE0] bg-[#F6F3FC] p-4 space-y-3">
                    <Badge>{room.activeCard.type.replace("_", " ")}</Badge>
                    <p className="font-heading font-bold">{room.activeCard.title}</p>
                    <p className="text-xs text-[#4C3D70]">{room.activeCard.prompt}</p>
                    <Input
                      placeholder="Optional justification (+8 pts)..."
                      value={choiceReasoning}
                      onChange={(e) => setChoiceReasoning(e.target.value)}
                      className="bg-white"
                    />
                    <div className="space-y-2">
                      {room.activeCard.options.map((opt) => (
                        <Button
                          key={opt.id}
                          variant="outline"
                          className="w-full justify-start text-left h-auto py-2.5"
                          onClick={() => {
                            dispatch("answer_card", { optionId: opt.id, justification: choiceReasoning });
                            setChoiceReasoning("");
                          }}
                        >
                          {opt.label}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {room.status === "active" && game?.gameplayType === "quiz" &&
            <LiveQuiz game={game} room={room} userId={me?.userId}
              onAnswer={(questionId, answer) => dispatch("quiz_answer", { questionId, answer })} />}

          {room.status === "active" && game?.gameplayType === "scenario" && currentStage && (
            <Card>
              <CardHeader>
                <Badge className="w-fit">Synchronized Team Scenario</Badge>
                <CardTitle className="pt-1">{currentStage.title}</CardTitle>
                <CardDescription className="text-[#3C3257]">{currentStage.situation}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {room.sharedResources && (
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                    {Object.entries(room.sharedResources).map(([k, val]) => (
                      <div key={k} className="rounded-xl bg-[#F5F2FB] border border-[#EFEAF8] p-2.5 space-y-1">
                        <div className="flex justify-between text-[10px] font-bold capitalize">
                          <span className="text-[#6C5D85]">{k}</span>
                          <span>{val}%</span>
                        </div>
                        <Progress value={val} className="h-1.5" />
                      </div>
                    ))}
                  </div>
                )}
                <Textarea
                  value={choiceReasoning}
                  onChange={(e) => setChoiceReasoning(e.target.value)}
                  placeholder="Write your team's reasoning before selecting a shared decision..."
                />
                <div className="space-y-2.5">
                  {currentStage.choices.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        dispatch("scenario_choice", { choiceId: c.id, reasoning: choiceReasoning });
                        setChoiceReasoning("");
                      }}
                      className="w-full rounded-xl border border-[#DCD2F2] bg-white p-4 text-left hover:border-[#7E6AE0] hover:bg-[#FAF7FF] transition-all cursor-pointer"
                    >
                      <p className="font-heading text-sm font-bold">{c.label}</p>
                      <p className="text-xs text-[#6C5D85] mt-1">{c.description}</p>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {room.status === "completed" && (
            <Card className="border-[#CBEBE1] bg-[#F4FCF9]">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-[#197257]">
                  <Trophy className="h-5 w-5" /> Final Standings & Team Results
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {game?.gameplayType === "quiz" && me && <ClaimQuizResult room={room} game={game} />}
                {[...room.participants]
                  .sort((a, b) => b.score - a.score)
                  .map((p, idx) => (
                    <div key={p.userId} className="flex items-center justify-between rounded-xl bg-white border border-[#D4EFE5] p-3.5">
                      <div className="flex items-center gap-3">
                        <span className="font-heading font-extrabold text-[#2FA884] w-6">#{idx + 1}</span>
                        <Avatar name={p.fullName} color={p.tokenColor} className="h-8 w-8" />
                        <div>
                          <p className="text-sm font-bold">{p.fullName}</p>
                          <p className="text-[11px] text-[#6C5D85]">{p.assignedRole} · {p.contributions} contributions</p>
                        </div>
                      </div>
                      <Badge variant="success">{p.score} pts</Badge>
                    </div>
                  ))}
              </CardContent>
            </Card>
          )}

          {/* Team Submission Box */}
          {me && room.status === "active" && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Submit Team Decision Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5">
                <Textarea
                  value={submissionText}
                  onChange={(e) => setSubmissionText(e.target.value)}
                  placeholder="Share your team's synthesized rationale for the facilitator to review..."
                  className="min-h-[72px]"
                />
                <Button
                  size="sm"
                  onClick={() => {
                    dispatch("team_submission", { text: submissionText });
                    setSubmissionText("");
                    toast.success("Team submission recorded!");
                  }}
                >
                  Submit Rationale
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right: Teams Leaderboard + Live Chat & Event Stream */}
        <div className="lg:col-span-4 space-y-5">
          <LiveLeaderboard room={room} />
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Teams & Contributions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {room.teams.map((t) => (
                <div key={t.id} className="rounded-xl border border-[#E2DAF4] p-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: t.color }} />
                      {t.name}
                    </p>
                    <p className="text-[11px] text-[#6C5D85] capitalize">Submission: {t.submissionStatus}</p>
                  </div>
                  <Badge>{t.score} pts</Badge>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="flex flex-col h-[420px]">
            <CardHeader className="pb-2 border-b border-[#F2EDF9]">
              <CardTitle className="text-base">Live Discussion & Event Feed</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto p-3.5 space-y-2.5">
              {room.events.map((ev) => (
                <div
                  key={ev.id}
                  className={`rounded-xl px-3 py-2 text-xs ${
                    ev.type === "intervention"
                      ? "bg-[#FFF6E6] border border-[#F6DFB5] text-[#80520E]"
                      : ev.type === "chat"
                      ? "bg-[#F1ECFA] text-[#352B4D]"
                      : "bg-[#F5F2FB] border border-[#EFEAF8] text-[#6C5D85]"
                  }`}
                >
                  <p className="font-bold text-[10px] mb-0.5">{ev.actorName}</p>
                  <p>{ev.message}</p>
                </div>
              ))}
            </CardContent>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!chatText.trim()) return;
                dispatch("chat", { message: chatText });
                setChatText("");
              }}
              className="p-3 border-t border-[#F2EDF9] flex gap-2"
            >
              <Input
                value={chatText}
                onChange={(e) => setChatText(e.target.value)}
                placeholder="Message your squad..."
                className="h-9 text-xs"
              />
              <Button type="submit" size="icon" className="h-9 w-9 shrink-0">
                <Send className="h-3.5 w-3.5" />
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
