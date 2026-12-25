"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ClipboardCheck, Layers, Radio, Users, Wand2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SimpleBarChart } from "@/components/charts/SkillCharts";
import type { EvaluationRecord, GameSession, SafeUser } from "@/lib/types";

export default function FacilitatorOverviewPage() {
  const [sessions, setSessions] = useState<GameSession[]>([]);
  const [evaluations, setEvaluations] = useState<EvaluationRecord[]>([]);
  const [users, setUsers] = useState<SafeUser[]>([]);

  useEffect(() => {
    fetch("/api/admin/overview")
      .then((r) => r.json())
      .then((d) => {
        setSessions(d.sessions ?? []);
        setEvaluations(d.evaluations ?? []);
        setUsers((d.users ?? []).filter((u: SafeUser) => u.role === "student"));
      });
  }, []);

  const activeCount = sessions.filter((s) => s.status === "active").length;
  const completedCount = sessions.filter((s) => s.status === "completed").length;
  const avgScore = evaluations.length
    ? Math.round(evaluations.reduce((s, e) => s + e.overallScore, 0) / evaluations.length)
    : 0;

  const chartData = evaluations.slice(0, 6).map((e) => ({
    name: e.userName.split(" ")[0],
    value: e.overallScore,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Badge>Facilitator Workspace</Badge>
          <h1 className="font-heading text-3xl font-extrabold mt-1">Facilitator Overview</h1>
          <p className="text-sm text-[#6C5D85]">Manage live rooms, design missions, observe squads, and review rubric evaluations.</p>
        </div>
        <div className="flex gap-2.5">
          <Link href="/facilitator/missions">
            <Button variant="outline"><Wand2 className="h-4 w-4" /> Mission Creator</Button>
          </Link>
          <Link href="/facilitator/sessions">
            <Button><Layers className="h-4 w-4" /> New Session</Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Participants", value: users.length, icon: Users, color: "bg-[#EFEAF9] text-[#7E6AE0]" },
          { label: "Active Sessions", value: activeCount, icon: Radio, color: "bg-[#E8F7F2] text-[#2FA884]" },
          { label: "Completed Sessions", value: completedCount, icon: Layers, color: "bg-[#FFF6E6] text-[#A4670F]" },
          { label: "Avg. Evaluation", value: `${avgScore}/100`, icon: ClipboardCheck, color: "bg-[#FDECF0] text-[#A82A3F]" },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.label}>
              <CardContent className="p-5 flex items-center gap-3.5">
                <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${kpi.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-[#6C5D85]">{kpi.label}</p>
                  <p className="font-heading text-2xl font-extrabold">{kpi.value}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Recent Evaluation Scores</CardTitle>
            <CardDescription>Individual rubric outcomes pending or approved by facilitator</CardDescription>
          </CardHeader>
          <CardContent>
            <SimpleBarChart data={chartData.length ? chartData : [{ name: "Demo", value: 82 }]} />
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="flex-row items-center justify-between pb-3">
            <div>
              <CardTitle>Live & Upcoming Rooms</CardTitle>
              <CardDescription>Monitor progress in real time</CardDescription>
            </div>
            <Link href="/facilitator/monitoring" className="text-xs font-semibold text-[#7E6AE0] hover:underline">
              Monitor All
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {sessions.slice(0, 4).map((s) => (
              <Link key={s.id} href={`/multiplayer/${s.id}`} className="flex items-center justify-between rounded-xl border border-[#E2DAF4] p-3.5 hover:bg-[#FAF7FF]">
                <div className="min-w-0">
                  <p className="text-sm font-bold truncate">{s.title}</p>
                  <p className="text-[11px] text-[#6C5D85]">{s.roomCode} · {s.participants.length} players</p>
                </div>
                <Badge variant={s.status === "active" ? "success" : "warning"} className="capitalize">
                  {s.status}
                </Badge>
              </Link>
            ))}
            <Link href="/facilitator/reports" className="inline-flex items-center gap-1 text-xs font-semibold text-[#7E6AE0] pt-2 hover:underline">
              Export CSV / PDF Reports <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
