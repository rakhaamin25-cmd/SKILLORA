"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Radio, Play, Square } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/primitives";
import { Input, Label, Select } from "@/components/ui/form-controls";
import type { GameItem, GameSession } from "@/lib/types";

export default function FacilitatorSessionsPage() {
  const [sessions, setSessions] = useState<GameSession[]>([]);
  const [games, setGames] = useState<GameItem[]>([]);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("Leadership Cohort Workshop");
  const [gameSlug, setGameSlug] = useState("crisis-management");
  const [maxParticipants, setMaxParticipants] = useState(8);
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [teamCount, setTeamCount] = useState(2);

  async function loadAll() {
    const [sRes, gRes] = await Promise.all([fetch("/api/sessions"), fetch("/api/games?includeDrafts=true")]);
    setSessions((await sRes.json()).sessions ?? []);
    setGames((await gRes.json()).games ?? []);
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ gameSlug, title, mode: "multiplayer", maxParticipants: Number(maxParticipants), durationMinutes: Number(durationMinutes), teamCount: Number(teamCount) }),
    });
    const d = await res.json();
    if (!res.ok) {
      toast.error(d.error || "Failed to create session");
      return;
    }
    toast.success(`Session created! Room code: ${d.session.roomCode}`);
    setOpen(false);
    loadAll();
  }

  async function updateStatus(id: string, status: "active" | "completed") {
    const res = await fetch(`/api/sessions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      toast.success(`Session marked ${status}`);
      loadAll();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Badge>Room & Cohort Control</Badge>
          <h1 className="font-heading text-3xl font-extrabold mt-1">Session Management</h1>
          <p className="text-sm text-[#6C5D85]">Create rooms, generate join codes, start timers, and review outcomes.</p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" /> Create Session
        </Button>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        {sessions.map((s) => (
          <Card key={s.id}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-2">
                <Badge variant={s.status === "active" ? "success" : s.status === "waiting" ? "warning" : "neutral"} className="capitalize">
                  {s.status}
                </Badge>
                <span className="font-mono text-xs font-bold bg-[#EFEAF9] text-[#321652] px-2.5 py-1 rounded-lg">{s.roomCode}</span>
              </div>
              <CardTitle className="text-lg pt-1">{s.title}</CardTitle>
              <CardDescription className="text-xs">
                {s.gameTitle} · {s.participants.length}/{s.maxParticipants} participants · {s.durationMinutes} min
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              <Link href={`/multiplayer/${s.id}`}>
                <Button size="sm" variant="outline"><Radio className="h-3.5 w-3.5" /> Open Room</Button>
              </Link>
              {s.status === "waiting" && (
                <Button size="sm" variant="success" onClick={() => updateStatus(s.id, "active")}>
                  <Play className="h-3.5 w-3.5" /> Start
                </Button>
              )}
              {s.status === "active" && (
                <Button size="sm" variant="destructive" onClick={() => updateStatus(s.id, "completed")}>
                  <Square className="h-3.5 w-3.5" /> End
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen} title="Create Facilitator Session" description="Generates a unique shareable room code automatically.">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Session Title</Label>
            <Input required value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Select Game</Label>
            <Select value={gameSlug} onChange={(e) => setGameSlug(e.target.value)}>
              {games.map((g) => (
                <option key={g.slug} value={g.slug}>{g.title}</option>
              ))}
            </Select>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label>Max Players</Label>
              <Input type="number" min={2} max={30} value={maxParticipants} onChange={(e) => setMaxParticipants(Number(e.target.value))} />
            </div>
            <div className="space-y-1.5">
              <Label>Teams</Label>
              <Input type="number" min={1} max={6} value={teamCount} onChange={(e) => setTeamCount(Number(e.target.value))} />
            </div>
            <div className="space-y-1.5">
              <Label>Duration (m)</Label>
              <Input type="number" min={10} max={120} value={durationMinutes} onChange={(e) => setDurationMinutes(Number(e.target.value))} />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Create & Generate Code</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
