"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { GameItem, GameSession, SafeUser } from "@/lib/types";

export default function FacilitatorDirectory() {
  const { section: current } = useParams<{ section: string }>();
  const [data, setData] = useState<{ games: GameItem[]; users: SafeUser[]; sessions: GameSession[] } | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    fetch("/api/admin/overview").then((response) => {
      if (!response.ok) throw new Error("Unable to load");
      return response.json();
    }).then(setData).catch(() => setError(true));
  }, []);
  if (error) return <Card className="p-6">Unable to load workspace data. Please refresh.</Card>;
  if (!data) return <div className="h-64 rounded-3xl bg-[#EFEAF8] animate-pulse" />;
  const title = current === "games" ? "Game Library" : current === "participants" ? "Participants" : current === "teams" ? "Teams" : null;
  if (!title) return <Card className="p-6">Section not found. <Link href="/facilitator">Return to overview</Link></Card>;
  return <div className="space-y-5">
    <header><Badge>Facilitator workspace</Badge><h1 className="mt-2 font-heading text-3xl font-extrabold">{title}</h1></header>
    {current === "games" && <div className="grid gap-4 md:grid-cols-2">
      {data.games.map((game) => <Card key={game.id}>
        <CardHeader><CardTitle>{game.title}</CardTitle></CardHeader>
        <CardContent><p className="mb-3 text-sm text-[#6C5D85]">{game.description}</p>
          <Link className="text-sm font-semibold text-[#7E6AE0]" href={`/games/${game.slug}`}>View simulation →</Link>
        </CardContent>
      </Card>)}
    </div>}
    {current === "participants" && <Card><CardHeader><CardTitle>Student directory</CardTitle></CardHeader>
      <CardContent className="space-y-2">
        {data.users.filter((user) => user.role === "student").map((user) =>
          <div key={user.id} className="flex justify-between rounded-xl bg-[#F5F2FB] p-3 text-sm">
            <b>{user.fullName}</b><span className="text-[#6C5D85]">{user.xp} XP</span>
          </div>)}
        {!data.users.some((user) => user.role === "student") && <p>No students found.</p>}
      </CardContent></Card>}
    {current === "teams" && <div className="space-y-4">
      {data.sessions.filter((session) => session.teams.length > 0).map((session) => <Card key={session.id}>
        <CardHeader><CardTitle>{session.title}</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {session.teams.map((team) => <div key={team.id} className="rounded-xl bg-[#F5F2FB] p-3">
            <b>{team.name}</b><p className="text-sm text-[#6C5D85]">{session.participants.filter((p) => p.teamId === team.id).map((p) => p.fullName).join(", ") || "No members assigned"}</p>
          </div>)}
          <Link className="text-sm font-semibold text-[#7E6AE0]" href={`/multiplayer/${session.id}`}>Open room →</Link>
        </CardContent>
      </Card>)}
      {!data.sessions.some((session) => session.teams.length > 0) && <Card className="p-6">No teams yet. Create a session to get started.</Card>}
    </div>}
  </div>;
}
