"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, MessageSquarePlus, Radio } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/form-controls";
import type { GameSession } from "@/lib/types";

export default function LiveMonitoringPage() {
  const [sessions, setSessions] = useState<GameSession[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [obsNote, setObsNote] = useState("");
  const [interveneMsg, setInterveneMsg] = useState("");

  async function loadSessions() {
    const res = await fetch("/api/sessions", { cache: "no-store" });
    const d = await res.json();
    const list: GameSession[] = d.sessions ?? [];
    setSessions(list);
    if (!selectedId && list.length) {
      setSelectedId(list.find((s) => s.status === "active")?.id ?? list[0].id);
    }
  }

  useEffect(() => {
    loadSessions();
    const t = setInterval(loadSessions, 3000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const current = sessions.find((s) => s.id === selectedId);

  async function sendAction(action: string, payload: Record<string, unknown>) {
    if (!current) return;
    const res = await fetch(`/api/sessions/${current.id}/action`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, ...payload }),
    });
    if (res.ok) {
      toast.success(action === "add_observation" ? "Observation note saved" : "Intervention alert broadcast to room!");
      setObsNote("");
      setInterveneMsg("");
      loadSessions();
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="success">
          <Radio className="h-3.5 w-3.5 animate-pulse" /> Live Session Monitoring
        </Badge>
        <h1 className="font-heading text-3xl font-extrabold mt-1">Monitor Teams in Real Time</h1>
        <p className="text-sm text-[#6C5D85]">Track team stage progress, submission status, record observation notes, and send live coaching prompts.</p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-2.5">
          {sessions.map((s) => (
            <Card
              key={s.id}
              onClick={() => setSelectedId(s.id)}
              className={`cursor-pointer transition-all ${selectedId === s.id ? "border-[#7E6AE0] ring-2 ring-[#7E6AE0]/20 bg-[#FAF7FF]" : ""}`}
            >
              <CardContent className="p-4 flex items-center justify-between">
                <div className="min-w-0">
                  <p className="font-heading font-bold text-sm truncate">{s.title}</p>
                  <p className="text-xs text-[#6C5D85]">{s.roomCode} · {s.teams.length} teams · {s.participants.length} players</p>
                </div>
                <Badge variant={s.status === "active" ? "success" : "warning"} className="capitalize">{s.status}</Badge>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="lg:col-span-8 space-y-5">
          {current && (
            <>
              <Card>
                <CardHeader>
                  <CardTitle>{current.title} ({current.roomCode})</CardTitle>
                  <CardDescription>{current.gameTitle} · {current.durationMinutes} min configured</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {current.teams.map((t) => (
                    <div key={t.id} className="rounded-xl border border-[#E2DAF4] p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm flex items-center gap-2">
                          <span className="h-3 w-3 rounded-full" style={{ background: t.color }} />
                          {t.name}
                        </span>
                        <div className="flex gap-2">
                          <Badge variant={t.submissionStatus === "submitted" ? "success" : "warning"} className="capitalize">
                            {t.submissionStatus}
                          </Badge>
                          <Badge>{t.score} pts</Badge>
                        </div>
                      </div>
                      <p className="text-xs text-[#6C5D85]">
                        Stage index: {t.stageIndex + 1} · {t.latestSubmission ? `Latest: "${t.latestSubmission}"` : "Awaiting submission..."}
                      </p>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <div className="grid sm:grid-cols-2 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-1.5">
                      <MessageSquarePlus className="h-4 w-4 text-[#7E6AE0]" /> Observation Note
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2.5">
                    <Textarea value={obsNote} onChange={(e) => setObsNote(e.target.value)} placeholder="Private debrief note about team dynamics..." className="min-h-[80px]" />
                    <Button size="sm" onClick={() => sendAction("add_observation", { note: obsNote })} disabled={!obsNote.trim()}>
                      Save Note
                    </Button>
                    <div className="space-y-1.5 pt-2">
                      {current.observationNotes.map((n) => (
                        <p key={n.id} className="text-[11px] bg-[#F5F2FB] rounded-lg p-2 border border-[#EFEAF8]">{n.note}</p>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-[#F6DFB5] bg-[#FFFBF2]">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-1.5 text-[#A4670F]">
                      <AlertTriangle className="h-4 w-4" /> Live Coaching Intervention
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2.5">
                    <Input value={interveneMsg} onChange={(e) => setInterveneMsg(e.target.value)} placeholder="e.g. 5 minutes left—confirm stakeholder impact!" className="bg-white" />
                    <Button size="sm" variant="warning" onClick={() => sendAction("intervene", { message: interveneMsg })} disabled={!interveneMsg.trim()}>
                      Broadcast Prompt
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
