"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, KeyRound, Plus, Radio, Users } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/form-controls";
import { Dialog } from "@/components/ui/primitives";
import type { GameItem, GameSession } from "@/lib/types";

export default function MultiplayerHubPage() {
  const router = useRouter();
  const [sessions, setSessions] = useState<GameSession[]>([]);
  const [games, setGames] = useState<GameItem[]>([]);
  const [roomCode, setRoomCode] = useState("");
  const [joining, setJoining] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  const [newGameSlug, setNewGameSlug] = useState("career-journey");
  const [newTitle, setNewTitle] = useState("Peer Simulation Squad");
  const [newMax, setNewMax] = useState(6);
  const [newDuration, setNewDuration] = useState(25);
  const [newTeams, setNewTeams] = useState(2);

  async function loadData() {
    const [sRes, gRes] = await Promise.all([
      fetch("/api/sessions?scope=all", { cache: "no-store" }),
      fetch("/api/games"),
    ]);
    const sData = await sRes.json();
    const gData = await gRes.json();
    setSessions(sData.sessions ?? []);
    const mpGames = (gData.games ?? []).filter((g: GameItem) => g.mode !== "individual");
    setGames(mpGames);
    if (mpGames.length && !mpGames.some((g: GameItem) => g.slug === newGameSlug)) {
      setNewGameSlug(mpGames[0].slug);
    }
  }

  useEffect(() => {
    loadData();
    const timer = setInterval(loadData, 5000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    if (!roomCode.trim()) return;
    setJoining(true);
    try {
      const res = await fetch("/api/sessions/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roomCode: roomCode.trim().toUpperCase() }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not join room");
        return;
      }
      toast.success(`Joined room ${data.session.roomCode}!`);
      router.push(`/multiplayer/${data.session.id}`);
    } finally {
      setJoining(false);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        gameSlug: newGameSlug,
        title: newTitle,
        mode: "multiplayer",
        maxParticipants: Number(newMax),
        durationMinutes: Number(newDuration),
        teamCount: Number(newTeams),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Failed to create room");
      return;
    }
    toast.success(`Created room ${data.session.roomCode}`);
    setCreateOpen(false);
    router.push(`/multiplayer/${data.session.id}`);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Badge>
            <Radio className="h-3.5 w-3.5" /> Real-Time Synchronized Rooms
          </Badge>
          <h1 className="font-heading text-3xl font-extrabold mt-1">Multiplayer Hub</h1>
          <p className="text-sm text-[#6C5D85]">
            Join a live simulation room with a code or host a collaborative team session.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" /> Create Room
        </Button>
      </div>

      {/* Join by Code Card */}
      <Card className="skillora-gradient text-white">
        <CardContent className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1">
            <h2 className="font-heading text-xl font-bold flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-[#FFD166]" /> Join with Room Code
            </h2>
            <p className="text-sm text-white/85">
              Try active demo codes <strong className="tracking-wider">CRJ202</strong> (Board Game) or <strong className="tracking-wider">CRS901</strong> (Crisis Simulation).
            </p>
          </div>
          <form onSubmit={handleJoin} className="flex items-center gap-2.5 w-full md:w-auto">
            <Input
              placeholder="e.g. CRJ202"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              className="uppercase tracking-widest font-bold text-[#2E1A4D] bg-white md:w-44"
              maxLength={8}
            />
            <Button type="submit" disabled={joining} className="bg-[#2FA884] hover:bg-[#1E8164] text-white shrink-0">
              {joining ? "Joining..." : "Join Room"}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Active & Waiting Rooms */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {sessions.map((room) => (
          <Card key={room.id} className="flex flex-col justify-between hover:border-[#C5AEEB] transition-all">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-2">
                <Badge variant={room.status === "active" ? "success" : room.status === "waiting" ? "warning" : "neutral"} className="capitalize">
                  {room.status}
                </Badge>
                <span className="font-mono text-xs font-extrabold tracking-widest text-[#321652] bg-[#EFEAF9] px-2.5 py-1 rounded-lg">
                  {room.roomCode}
                </span>
              </div>
              <CardTitle className="text-base pt-2">{room.title}</CardTitle>
              <CardDescription className="text-xs">
                {room.gameTitle} · Host: {room.hostName}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between text-xs text-[#6C5D85]">
                <span className="flex items-center gap-1">
                  <Users className="h-3.5 w-3.5 text-[#7E6AE0]" />
                  {room.participants.length} / {room.maxParticipants} players
                </span>
                <span>{room.teams.length} teams · {room.durationMinutes}m</span>
              </div>
              <Link href={`/multiplayer/${room.id}`}>
                <Button variant={room.status === "completed" ? "outline" : "default"} size="sm" className="w-full">
                  {room.status === "completed" ? "View Final Results" : "Enter Lobby"}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={createOpen} onOpenChange={setCreateOpen} title="Host Multiplayer Room" description="Launch a synchronized waiting lobby with shareable room code.">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Room Title</Label>
            <Input required value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Select Simulation</Label>
            <Select value={newGameSlug} onChange={(e) => setNewGameSlug(e.target.value)}>
              {games.map((g) => (
                <option key={g.slug} value={g.slug}>
                  {g.title} ({g.gameplayType.replace("_", " ")})
                </option>
              ))}
            </Select>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label>Max Players</Label>
              <Input type="number" min={2} max={24} value={newMax} onChange={(e) => setNewMax(Number(e.target.value))} />
            </div>
            <div className="space-y-1.5">
              <Label>Teams</Label>
              <Input type="number" min={1} max={6} value={newTeams} onChange={(e) => setNewTeams(Number(e.target.value))} />
            </div>
            <div className="space-y-1.5">
              <Label>Minutes</Label>
              <Input type="number" min={10} max={90} value={newDuration} onChange={(e) => setNewDuration(Number(e.target.value))} />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button type="submit">Create & Open Lobby</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
