"use client";

import { useEffect, useState } from "react";
import { Brain, CheckCircle2, HeartHandshake, Lock, ShieldAlert, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/form-controls";
import { WELLBEING_RESOURCES } from "@/lib/data/assessments";
import type { AssessmentDefinition, AssessmentSubmission } from "@/lib/types";

export default function AssessmentCenterPage() {
  const [assessments, setAssessments] = useState<AssessmentDefinition[]>([]);
  const [results, setResults] = useState<AssessmentSubmission[]>([]);
  const [active, setActive] = useState<AssessmentDefinition | null>(null);
  const [answers, setAnswers] = useState<Record<string, string | number>>({});
  const [submitting, setSubmitting] = useState(false);

  async function loadData() {
    const res = await fetch("/api/assessments");
    const d = await res.json();
    setAssessments(d.assessments ?? []);
    setResults(d.results ?? []);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!active) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/assessments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assessmentSlug: active.slug, answers }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to save assessment");
        return;
      }
      toast.success(active.isPrivate ? "Private entry saved securely to your account only." : "Assessment completed! +80 XP");
      setActive(null);
      setAnswers({});
      loadData();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <Badge>
          <Sparkles className="h-3.5 w-3.5" /> Transparent & Ethical Evaluation
        </Badge>
        <h1 className="font-heading text-3xl font-extrabold mt-1">Assessment Center</h1>
        <p className="text-sm text-[#6C5D85] max-w-3xl">
          Understand your current strengths across cognitive practice, soft skills, self-awareness, and voluntary wellbeing check-ins. None of these tools diagnose clinical conditions or claim to produce a clinical IQ score.
        </p>
      </div>

      {/* Active Assessment Runner */}
      {active ? (
        <Card className="border-[#D9CBF3]">
          <CardHeader className="border-b border-[#F2EDF9]">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex gap-2">
                  <Badge className="capitalize">{active.category.replace("_", " ")}</Badge>
                  {active.isPrivate && (
                    <Badge variant="success">
                      <Lock className="h-3 w-3" /> Private to You Only
                    </Badge>
                  )}
                </div>
                <CardTitle className="text-2xl">{active.title}</CardTitle>
              </div>
              <Button variant="outline" size="sm" onClick={() => setActive(null)}>
                Cancel
              </Button>
            </div>
            <div className="mt-3 rounded-xl bg-[#FFF6E6] border border-[#F6DFB5] p-3 text-xs text-[#80520E] flex items-start gap-2">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-[#E5A13B]" />
              <span>{active.transparencyNotice}</span>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {active.questions.map((q, idx) => (
                <div key={q.id} className="rounded-2xl border border-[#E2DAF4] bg-[#F5F2FB] p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#7E6AE0]">Q{idx + 1} · {q.dimension}</span>
                  </div>
                  <p className="text-sm font-semibold text-[#2E1A4D]">{q.prompt}</p>

                  {q.type === "choice" && q.options && (
                    <div className="grid sm:grid-cols-2 gap-2">
                      {q.options.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setAnswers((p) => ({ ...p, [q.id]: opt.value }))}
                          className={`rounded-xl border p-3 text-left text-xs font-medium cursor-pointer transition-all ${
                            answers[q.id] === opt.value
                              ? "border-[#7E6AE0] bg-[#EFEAF9] text-[#321652] font-semibold"
                              : "border-[#DCD2F2] bg-white hover:border-[#A799EB]"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {q.type === "likert" && (
                    <div className="flex flex-wrap gap-2">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setAnswers((p) => ({ ...p, [q.id]: n }))}
                          className={`flex-1 min-w-[48px] rounded-xl border py-2.5 text-sm font-bold cursor-pointer ${
                            Number(answers[q.id]) === n
                              ? "border-[#7E6AE0] bg-[#7E6AE0] text-white"
                              : "border-[#DCD2F2] bg-white text-[#321652]"
                          }`}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  )}

                  {q.type === "mood" && q.options && (
                    <div className="grid sm:grid-cols-2 gap-2">
                      {q.options.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setAnswers((p) => ({ ...p, [q.id]: opt.value }))}
                          className={`rounded-xl border p-3 text-left text-xs font-semibold cursor-pointer ${
                            answers[q.id] === opt.value
                              ? "border-[#2FA884] bg-[#E8F7F2] text-[#197257]"
                              : "border-[#DCD2F2] bg-white"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {q.type === "reflection" && (
                    <Textarea
                      value={String(answers[q.id] ?? "")}
                      onChange={(e) => setAnswers((p) => ({ ...p, [q.id]: e.target.value }))}
                      placeholder="Write honestly—private reflections stay visible only to you."
                      className="bg-white"
                    />
                  )}
                </div>
              ))}
              <Button type="submit" size="lg" disabled={submitting}>
                {submitting ? "Saving..." : active.isPrivate ? "Save Private Entry" : "Submit Assessment"}
              </Button>
            </form>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {assessments.map((a) => {
            const latest = results.find((r) => r.assessmentSlug === a.slug);
            return (
              <Card key={a.id} className="flex flex-col justify-between">
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant={a.isPrivate ? "success" : "default"} className="capitalize">
                      {a.isPrivate && <Lock className="h-3 w-3" />}
                      {a.category.replace("_", " ")}
                    </Badge>
                    <span className="text-xs text-[#6C5D85]">{a.durationMinutes} min</span>
                  </div>
                  <CardTitle className="pt-2">{a.title}</CardTitle>
                  <CardDescription>{a.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="rounded-xl bg-[#FAF7FF] border border-[#EDE5FA] p-3 text-[11px] text-[#5D5378]">
                    {a.transparencyNotice}
                  </p>
                  <div className="flex items-center justify-between">
                    {latest ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2FA884]">
                        <CheckCircle2 className="h-4 w-4" />
                        {latest.overallScore !== undefined ? `Latest: ${latest.overallScore}/100` : "Saved privately"}
                      </span>
                    ) : (
                      <span className="text-xs text-[#8A80A5]">Not started yet</span>
                    )}
                    <Button size="sm" onClick={() => { setActive(a); setAnswers({}); }}>
                      {latest ? "Retake" : "Start"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Supportive Wellbeing Resources */}
      <Card className="bg-[#F4FCF9] border-[#CBEBE1]">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2 text-[#197257]">
            <HeartHandshake className="h-5 w-5" /> Supportive Wellbeing Resources
          </CardTitle>
          <CardDescription className="text-[#355A4F]">
            Optional self-care practices—no diagnosis, completely separate from academic or institutional performance metrics.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid md:grid-cols-3 gap-4">
          {WELLBEING_RESOURCES.map((res) => (
            <div key={res.title} className="rounded-xl bg-white border border-[#D4EFE5] p-4 space-y-1.5">
              <Badge variant="success" className="text-[10px]">{res.category}</Badge>
              <p className="font-heading text-sm font-bold text-[#2E1A4D]">{res.title}</p>
              <p className="text-xs text-[#546B64] leading-relaxed">{res.description}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Personal Recent Results */}
      {results.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Brain className="h-4.5 w-4.5 text-[#7E6AE0]" /> Your Personal Assessment History
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {results.map((r) => (
              <div key={r.id} className="rounded-xl border border-[#E2DAF4] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-[#2E1A4D] flex items-center gap-2">
                    {r.assessmentSlug.replace(/-/g, " ")}
                    {r.isPrivate && <Badge variant="success" className="text-[10px]">Private</Badge>}
                  </p>
                  <p className="text-xs text-[#6C5D85] mt-0.5">{r.summary}</p>
                </div>
                {r.overallScore !== undefined && <Badge>{r.overallScore}/100</Badge>}
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
