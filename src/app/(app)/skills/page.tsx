"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, TrendingUp } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/primitives";
import { ProgressLineChart, SkillRadarChart } from "@/components/charts/SkillCharts";
import { SKILL_LABELS } from "@/lib/data/rubrics";
import type { SkillProfileSnapshot } from "@/lib/types";

export default function SkillProfilePage() {
  const [profile, setProfile] = useState<SkillProfileSnapshot | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/skills")
      .then((r) => r.json())
      .then((d) => setProfile(d.profile ?? null))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !profile) {
    return <div className="h-96 rounded-3xl bg-[#EFEAF8] animate-pulse" />;
  }

  const entries = Object.entries(profile.skills);
  const radarData = entries.slice(0, 8).map(([key, score]) => ({
    skill: (SKILL_LABELS[key] ?? key).split(" ")[0],
    score,
  }));
  const weakest = [...entries].sort((a, b) => a[1] - b[1]).slice(0, 2);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Badge>Competency Tracking</Badge>
          <h1 className="font-heading text-3xl font-extrabold mt-1">My Skill Profile</h1>
          <p className="text-sm text-[#6C5D85]">
            Progress evolves with every simulation, assessment, and facilitator review—never a permanent fixed label.
          </p>
        </div>
        <Link href="/development-plan">
          <Button>
            Open Development Plan <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Competency Radar</CardTitle>
            <CardDescription>Current balance across core career readiness domains</CardDescription>
          </CardHeader>
          <CardContent>
            <SkillRadarChart data={radarData} height={310} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-[#2FA884]" /> Growth Trajectory Over Time
            </CardTitle>
            <CardDescription>Communication, Collaboration, Leadership, and Decision Making</CardDescription>
          </CardHeader>
          <CardContent>
            <ProgressLineChart
              data={profile.history}
              lines={[
                { key: "communication", name: "Communication", color: "#7E6AE0" },
                { key: "collaboration", name: "Collaboration", color: "#2FA884" },
                { key: "leadership", name: "Leadership", color: "#E5A13B" },
                { key: "decision_making", name: "Decision Making", color: "#DC5473" },
              ]}
              height={310}
            />
          </CardContent>
        </Card>
      </div>

      {/* All 10 Skills */}
      <Card>
        <CardHeader>
          <CardTitle>All 10 Core Competencies</CardTitle>
          <CardDescription>Detailed readiness scores calculated from practical simulation evidence</CardDescription>
        </CardHeader>
        <CardContent className="grid sm:grid-cols-2 gap-5">
          {entries.map(([key, score]) => (
            <div key={key} className="space-y-2 rounded-xl border border-[#EFEAF8] bg-[#F5F2FB] p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[#2E1A4D]">{SKILL_LABELS[key] ?? key}</span>
                <Badge variant={score >= 82 ? "success" : score >= 70 ? "default" : "warning"}>
                  {score} / 100
                </Badge>
              </div>
              <Progress value={score} />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Recommended Next Sims */}
      <Card className="bg-[#F6F3FC] border-[#E0D4F7]">
        <CardHeader>
          <CardTitle>Targeted Recommendations</CardTitle>
          <CardDescription>
            Based on your current growth edges: {weakest.map(([k]) => SKILL_LABELS[k] ?? k).join(" & ")}
          </CardDescription>
        </CardHeader>
        <CardContent className="grid sm:grid-cols-3 gap-4">
          {[
            { slug: "job-interview", title: "Job Interview Simulation", note: "Sharpens concise communication & STAR answers" },
            { slug: "workplace-conflict", title: "Workplace Conflict", note: "Builds leadership & calm de-escalation" },
            { slug: "crisis-management", title: "Crisis Management", note: "Stretches adaptability under live pressure" },
          ].map((rec) => (
            <Link key={rec.slug} href={`/play/${rec.slug}`} className="rounded-xl bg-white border border-[#E2DAF4] p-4 hover:border-[#7E6AE0] transition-all">
              <p className="font-heading font-bold text-sm text-[#2E1A4D]">{rec.title}</p>
              <p className="text-xs text-[#6C5D85] mt-1">{rec.note}</p>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#7E6AE0] mt-3">
                Practice Now <ArrowRight className="h-3 w-3" />
              </span>
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
