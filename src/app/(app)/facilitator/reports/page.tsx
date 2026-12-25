"use client";

import { useEffect, useState } from "react";
import { Download, Printer } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import type { EvaluationRecord, GameSession } from "@/lib/types";

export default function FacilitatorReportsPage() {
  const [evaluations, setEvaluations] = useState<EvaluationRecord[]>([]);
  const [sessions, setSessions] = useState<GameSession[]>([]);

  useEffect(() => {
    fetch("/api/admin/overview")
      .then((r) => r.json())
      .then((d) => {
        setEvaluations(d.evaluations ?? []);
        setSessions(d.sessions ?? []);
      });
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 no-print">
        <div>
          <Badge>Export & Debrief</Badge>
          <h1 className="font-heading text-3xl font-extrabold mt-1">Facilitator Reports</h1>
          <p className="text-sm text-[#6C5D85]">Download CSV datasets or print formatted PDF performance reports.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href="/api/reports/export?type=evaluations">
            <Button variant="outline"><Download className="h-4 w-4" /> Evaluations CSV</Button>
          </a>
          <a href="/api/reports/export?type=sessions">
            <Button variant="outline"><Download className="h-4 w-4" /> Sessions CSV</Button>
          </a>
          <Button onClick={() => window.print()}>
            <Printer className="h-4 w-4" /> Print / Save PDF
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Participant Evaluation Summary</CardTitle>
          <CardDescription>Wellbeing check-ins are strictly excluded from facilitator reporting.</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-[#E2DAF4] text-xs uppercase text-[#7A7094]">
                <th className="py-3 pr-4">Participant</th>
                <th className="py-3 pr-4">Simulation</th>
                <th className="py-3 pr-4">Score</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3">Completed</th>
              </tr>
            </thead>
            <tbody>
              {evaluations.map((ev) => (
                <tr key={ev.id} className="border-b border-[#F4F0FA] last:border-0">
                  <td className="py-3 pr-4 font-semibold">{ev.userName}</td>
                  <td className="py-3 pr-4 text-[#5D5378]">{ev.gameTitle}</td>
                  <td className="py-3 pr-4 font-heading font-bold text-[#321652]">{ev.overallScore}/100</td>
                  <td className="py-3 pr-4">
                    <Badge variant={ev.approvedByFacilitator ? "success" : "warning"}>
                      {ev.approvedByFacilitator ? "Approved" : "Pending"}
                    </Badge>
                  </td>
                  <td className="py-3 text-xs text-[#6C5D85]">{formatDate(ev.completedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Session Participation Summary</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-[#E2DAF4] text-xs uppercase text-[#7A7094]">
                <th className="py-3 pr-4">Code</th>
                <th className="py-3 pr-4">Title</th>
                <th className="py-3 pr-4">Game</th>
                <th className="py-3 pr-4">Participants</th>
                <th className="py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((s) => (
                <tr key={s.id} className="border-b border-[#F4F0FA] last:border-0">
                  <td className="py-3 pr-4 font-mono font-bold text-[#321652]">{s.roomCode}</td>
                  <td className="py-3 pr-4 font-semibold">{s.title}</td>
                  <td className="py-3 pr-4 text-[#5D5378]">{s.gameTitle}</td>
                  <td className="py-3 pr-4">{s.participants.length} / {s.maxParticipants}</td>
                  <td className="py-3"><Badge className="capitalize">{s.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
