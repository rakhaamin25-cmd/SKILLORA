"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Plus, Target } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, Progress } from "@/components/ui/primitives";
import { Input, Label, Select, Textarea } from "@/components/ui/form-controls";
import { SKILL_LABELS } from "@/lib/data/rubrics";
import type { DevelopmentGoal } from "@/lib/types";

export default function DevelopmentPlanPage() {
  const [goals, setGoals] = useState<DevelopmentGoal[]>([]);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [targetSkill, setTargetSkill] = useState("communication");
  const [targetScore, setTargetScore] = useState(85);
  const [dueDate, setDueDate] = useState("2027-02-15");
  const [notes, setNotes] = useState("");

  async function loadGoals() {
    const res = await fetch("/api/skills");
    const d = await res.json();
    setGoals(d.goals ?? []);
  }

  useEffect(() => {
    loadGoals();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/skills", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, targetSkill, targetScore, dueDate, notes }),
    });
    if (!res.ok) {
      toast.error("Could not save goal");
      return;
    }
    toast.success("Learning goal added!");
    setOpen(false);
    setTitle("");
    setNotes("");
    loadGoals();
  }

  async function toggleStatus(goal: DevelopmentGoal) {
    const next = goal.status === "completed" ? "in_progress" : "completed";
    const res = await fetch("/api/skills", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: goal.id, status: next }),
    });
    if (res.ok) {
      toast.success(next === "completed" ? "Goal completed!" : "Goal reopened");
      loadGoals();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Badge>Personal Growth Roadmap</Badge>
          <h1 className="font-heading text-3xl font-extrabold mt-1">Development Plan</h1>
          <p className="text-sm text-[#6C5D85]">Set concrete competency goals linked to real-life simulations.</p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" /> New Goal
        </Button>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        {goals.map((g) => (
          <Card key={g.id} className={g.status === "completed" ? "bg-[#F4FCF9] border-[#CBEBE1]" : ""}>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EFEAF9] text-[#7E6AE0]">
                    <Target className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <CardTitle className="text-base">{g.title}</CardTitle>
                    <p className="text-xs text-[#6C5D85]">
                      Target: {SKILL_LABELS[g.targetSkill] ?? g.targetSkill} · Due {g.dueDate}
                    </p>
                  </div>
                </div>
                <Badge variant={g.status === "completed" ? "success" : "default"}>
                  {g.status === "completed" ? "Completed" : "In Progress"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold text-[#321652]">
                  <span>Current progress</span>
                  <span>{g.currentScore} / {g.targetScore}</span>
                </div>
                <Progress value={Math.round((g.currentScore / g.targetScore) * 100)} />
              </div>
              {g.notes && <p className="text-xs text-[#6C5D85] leading-relaxed">{g.notes}</p>}
              <div className="flex items-center justify-between pt-2 border-t border-[#EFEAF9]">
                {g.recommendedGameSlug ? (
                  <Link href={`/play/${g.recommendedGameSlug}`} className="text-xs font-semibold text-[#7E6AE0] hover:underline">
                    Practice linked simulation →
                  </Link>
                ) : (
                  <span />
                )}
                <Button variant="outline" size="sm" onClick={() => toggleStatus(g)}>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {g.status === "completed" ? "Mark Active" : "Mark Complete"}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen} title="Add Personal Learning Goal" description="Track measurable progress across your SKILLORA simulations.">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Goal Title</Label>
            <Input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Improve stakeholder negotiation clarity" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Target Skill</Label>
              <Select value={targetSkill} onChange={(e) => setTargetSkill(e.target.value)}>
                {Object.entries(SKILL_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>{label}</option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Target Score (50–100)</Label>
              <Input type="number" min={50} max={100} value={targetScore} onChange={(e) => setTargetScore(Number(e.target.value))} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Target Date</Label>
            <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Action Plan Notes</Label>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Which simulation or habit will help you reach this goal?" />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Save Goal</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
