"use client";

import { useEffect, useState } from "react";
import { History } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { EvaluationResultCard } from "@/components/evaluation/EvaluationResultCard";
import { EmptyState } from "@/components/ui/primitives";
import { Card, CardContent } from "@/components/ui/card";
import { formatDateTime } from "@/lib/utils";
import type { EvaluationRecord } from "@/lib/types";

export default function MissionHistoryPage() {
  const [evaluations, setEvaluations] = useState<EvaluationRecord[]>([]);
  const [selected, setSelected] = useState<EvaluationRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/evaluations?scope=mine")
      .then((r) => r.json())
      .then((d) => {
        const list = d.evaluations ?? [];
        setEvaluations(list);
        setSelected(list[0] ?? null);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="h-80 rounded-3xl bg-[#EFEAF8] animate-pulse" />;

  return (
    <div className="space-y-6">
      <div>
        <Badge>Completed Simulations</Badge>
        <h1 className="font-heading text-3xl font-extrabold mt-1">Mission History & Evaluations</h1>
        <p className="text-sm text-[#6C5D85]">Review your decision scores, written reasoning feedback, and facilitator comments.</p>
      </div>

      {evaluations.length === 0 ? (
        <EmptyState
          icon={<History className="h-6 w-6" />}
          title="No completed missions yet"
          description="Finish a scenario, AI roleplay, or board game in the Game Center to view full rubric reports here."
        />
      ) : (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-2.5">
            {evaluations.map((ev) => (
              <Card
                key={ev.id}
                onClick={() => setSelected(ev)}
                className={`cursor-pointer transition-all ${
                  selected?.id === ev.id ? "border-[#7E6AE0] ring-2 ring-[#7E6AE0]/20 bg-[#FAF7FF]" : "hover:border-[#C5AEEB]"
                }`}
              >
                <CardContent className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-heading font-bold text-sm truncate">{ev.gameTitle}</p>
                    <p className="text-[11px] text-[#6C5D85] mt-0.5">{formatDateTime(ev.completedAt)}</p>
                    <div className="flex gap-1.5 mt-2">
                      <Badge variant="outline" className="text-[10px] capitalize">{ev.gameplayType.replace("_", " ")}</Badge>
                      {ev.approvedByFacilitator && <Badge variant="success" className="text-[10px]">Reviewed</Badge>}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-heading text-2xl font-extrabold text-[#321652]">{ev.overallScore}</p>
                    <p className="text-[10px] font-semibold text-[#2FA884]">+{ev.xpEarned} XP</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="lg:col-span-8 space-y-4">
            {selected && (
              <>
                <EvaluationResultCard evaluation={selected} />
                {selected.facilitatorFeedback && (
                  <Card className="border-[#CBEBE1] bg-[#F4FCF9]">
                    <CardContent className="p-5 space-y-1">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#197257]">Facilitator Feedback</p>
                      <p className="text-sm text-[#244D40] leading-relaxed">{selected.facilitatorFeedback}</p>
                    </CardContent>
                  </Card>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
