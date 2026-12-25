"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, ClipboardCheck } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/form-controls";
import type { EvaluationRecord } from "@/lib/types";

export default function EvaluationCenterPage() {
  const [evaluations, setEvaluations] = useState<EvaluationRecord[]>([]);
  const [selected, setSelected] = useState<EvaluationRecord | null>(null);
  const [feedback, setFeedback] = useState("");
  const [score, setScore] = useState(80);
  const [saving, setSaving] = useState(false);

  async function loadEvaluations() {
    const res = await fetch("/api/evaluations?scope=all");
    const d = await res.json();
    const list: EvaluationRecord[] = d.evaluations ?? [];
    setEvaluations(list);
    if (!selected && list.length) {
      setSelected(list[0]);
      setFeedback(list[0].facilitatorFeedback ?? list[0].aiSummary ?? "");
      setScore(list[0].overallScore);
    }
  }

  useEffect(() => {
    loadEvaluations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleApprove(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch("/api/evaluations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          evaluationId: selected.id,
          facilitatorFeedback: feedback,
          overallScore: Number(score),
          approvedByFacilitator: true,
        }),
      });
      if (!res.ok) {
        toast.error("Failed to approve evaluation");
        return;
      }
      toast.success("Evaluation approved & feedback sent to participant!");
      loadEvaluations();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <Badge>Human-in-the-Loop Rubric Review</Badge>
        <h1 className="font-heading text-3xl font-extrabold mt-1">Evaluation Center</h1>
        <p className="text-sm text-[#6C5D85]">Review written reasoning samples, refine rubric scores, and approve AI-assisted feedback.</p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-2.5">
          {evaluations.map((ev) => (
            <Card
              key={ev.id}
              onClick={() => {
                setSelected(ev);
                setFeedback(ev.facilitatorFeedback ?? ev.aiSummary ?? "");
                setScore(ev.overallScore);
              }}
              className={`cursor-pointer transition-all ${selected?.id === ev.id ? "border-[#7E6AE0] ring-2 ring-[#7E6AE0]/20 bg-[#FAF7FF]" : ""}`}
            >
              <CardContent className="p-4 flex items-center justify-between gap-3">
                <div>
                  <p className="font-heading font-bold text-sm">{ev.userName}</p>
                  <p className="text-xs text-[#6C5D85]">{ev.gameTitle}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={ev.approvedByFacilitator ? "success" : "warning"}>
                    {ev.approvedByFacilitator ? "Approved" : "Needs Review"}
                  </Badge>
                  <span className="font-heading text-lg font-extrabold text-[#321652]">{ev.overallScore}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="lg:col-span-7">
          {selected && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ClipboardCheck className="h-5 w-5 text-[#7E6AE0]" />
                  {selected.userName} — {selected.gameTitle}
                </CardTitle>
                <CardDescription>Evaluator draft: {selected.evaluatorType.replace("_", " ")}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase text-[#6C5D85]">Participant Reasoning Samples</p>
                  {selected.reasoningSamples.length ? (
                    selected.reasoningSamples.map((r, i) => (
                      <blockquote key={i} className="rounded-xl bg-[#FAF7FF] border-l-4 border-[#7E6AE0] p-3 text-xs italic text-[#3C3257]">
                        “{r}”
                      </blockquote>
                    ))
                  ) : (
                    <p className="text-xs text-[#8A80A5]">No written samples attached.</p>
                  )}
                </div>

                <form onSubmit={handleApprove} className="space-y-4">
                  <div className="space-y-1.5 max-w-[160px]">
                    <Label>Adjusted Score (0–100)</Label>
                    <Input type="number" min={0} max={100} value={score} onChange={(e) => setScore(Number(e.target.value))} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Facilitator Written Feedback</Label>
                    <Textarea value={feedback} onChange={(e) => setFeedback(e.target.value)} className="min-h-[110px]" required />
                  </div>
                  <Button type="submit" variant="success" disabled={saving}>
                    <CheckCircle2 className="h-4 w-4" />
                    {saving ? "Saving..." : "Approve & Publish Feedback"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
