"use client";

import { useEffect, useState } from "react";
import { Archive, Copy, Eye, Plus, Rocket, Trash2, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/form-controls";
import { Dialog } from "@/components/ui/primitives";
import type { GameItem, QuizQuestion } from "@/lib/types";
import { emptyQuizQuestion, QuizQuestionEditor } from "@/components/games/QuizQuestionEditor";

interface BuilderStage {
  id: string;
  title: string;
  situation: string;
  choiceALabel: string;
  choiceAConsequence: string;
  choiceBLabel: string;
  choiceBConsequence: string;
  nextA?: string;
  nextB?: string;
}

export default function MissionCreatorPage() {
  const [missions, setMissions] = useState<GameItem[]>([]);
  const [editingMission, setEditingMission] = useState<GameItem | null>(null);
  const [gameplayType, setGameplayType] = useState<"scenario" | "quiz" | "roleplay">("scenario");
  const [roleName, setRoleName] = useState("");
  const [roleOpening, setRoleOpening] = useState("");
  const [rolePrompts, setRolePrompts] = useState("");
  const [questions, setQuestions] = useState<QuizQuestion[]>(() => [emptyQuizQuestion("q_1")]);
  const [coverUrl, setCoverUrl] = useState("");
  const [uploadingCover, setUploadingCover] = useState(false);
  const [xpPerCorrect, setXpPerCorrect] = useState(20);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Workplace & HR");
  const [difficulty, setDifficulty] = useState<"beginner" | "intermediate" | "advanced">("intermediate");
  const [mode, setMode] = useState<"individual" | "multiplayer" | "both">("both");
  const [durationMinutes, setDurationMinutes] = useState(20);
  const [skillsInput, setSkillsInput] = useState("Communication, Decision Making, Collaboration");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [stages, setStages] = useState<BuilderStage[]>([
    {
      id: "st_1",
      title: "Stage 1: Initial Dilemma",
      situation: "Two departments disagree on the deadline and quality threshold for a community launch.",
      choiceALabel: "Facilitate a joint prioritization meeting",
      choiceAConsequence: "Trust increases and both sides align on a phased rollout.",
      choiceBLabel: "Pick a deadline unilaterally to avoid delay",
      choiceBConsequence: "Speed rises briefly, yet team morale and buy-in drop.",
    },
  ]);

  async function loadMissions() {
    const res = await fetch("/api/missions");
    const d = await res.json();
    setMissions(d.missions ?? []);
  }

  useEffect(() => {
    loadMissions();
  }, []);

  function addStage() {
    setStages((prev) => [
      ...prev,
      {
        id: `st_${crypto.randomUUID()}`,
        title: `Stage ${prev.length + 1}: Follow-up Challenge`,
        situation: "A new stakeholder constraint shifts your initial plan.",
        choiceALabel: "Adapt transparently with revised scope",
        choiceAConsequence: "Stakeholders stay aligned with realistic expectations.",
        choiceBLabel: "Stick rigidly to the original plan",
        choiceBConsequence: "Execution pressure mounts and quality dips.",
      },
    ]);
  }

  function beginEdit(mission: GameItem) {
    if (!mission.scenario && mission.gameplayType !== "quiz" && !mission.roleplay) return;
    setEditingMission(mission);
    setGameplayType(mission.gameplayType === "quiz" ? "quiz" : mission.roleplay ? "roleplay" : "scenario");
    setRoleName(mission.roleplay?.role ?? "");
    setRoleOpening(mission.roleplay?.openingMessage ?? "");
    setRolePrompts(mission.roleplay?.practicePrompts?.join("\n") ?? "");
    setQuestions(mission.quizQuestions ?? [emptyQuizQuestion()]);
    setCoverUrl(mission.coverImageUrl ?? "");
    setXpPerCorrect(mission.xpPerCorrect ?? 20);
    setTitle(mission.title);
    setSubtitle(mission.subtitle);
    setDescription(mission.description);
    setCategory(mission.category);
    setDifficulty(mission.difficulty);
    setMode(mission.mode);
    setDurationMinutes(mission.durationMinutes);
    setSkillsInput(mission.skills.join(", "));
    if (mission.scenario) setStages(mission.scenario.stages.map((stage) => ({
      id: stage.id, title: stage.title, situation: stage.situation,
      choiceALabel: stage.choices[0]?.label ?? "",
      choiceAConsequence: stage.choices[0]?.consequenceText ?? "",
      choiceBLabel: stage.choices[1]?.label ?? "",
      choiceBConsequence: stage.choices[1]?.consequenceText ?? "",
      nextA: stage.choices[0]?.nextStageId ?? "finish",
      nextB: stage.choices[1]?.nextStageId ?? "finish",
    })));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingMission(null);
    setGameplayType("scenario");
    setRoleName(""); setRoleOpening(""); setRolePrompts("");
    setQuestions([emptyQuizQuestion()]);
    setCoverUrl("");
    setXpPerCorrect(20);
    setTitle("");
    setSubtitle("");
    setDescription("");
    setStages([{
      id: "st_1", title: "Stage 1: Initial Dilemma", situation: "",
      choiceALabel: "", choiceAConsequence: "", choiceBLabel: "", choiceBConsequence: "",
    }]);
  }

  async function uploadCover(file?: File) {
    if (!file) return;
    setUploadingCover(true);
    try {
      const form = new FormData();
      form.set("file", file);
      const response = await fetch("/api/missions/cover", { method: "POST", body: form });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unggahan gagal.");
      setCoverUrl(data.url);
      toast.success("Sampul berhasil diunggah.");
    } catch (cause) { toast.error(cause instanceof Error ? cause.message : "Unggahan gagal."); }
    finally { setUploadingCover(false); }
  }

  async function saveMission(status: "draft" | "published") {
    if (!title.trim() || !description.trim()) {
      toast.error("Please enter a mission title and description.");
      return;
    }
    if (gameplayType === "quiz" && questions.some((q) =>
      q.prompt.trim().length < 5 || q.explanation.trim().length < 3 || q.options.some((option) => !option.trim()) ||
      (q.type === "multiple_select" && !q.correctIndices?.length) ||
      (q.type === "matching" && (q.matchPrompts?.length !== q.options.length || q.matchPrompts.some((p) => !p.trim()))))) {
      toast.error("Lengkapi pertanyaan, keempat pilihan, dan penjelasan.");
      return;
    }
    const prompts = rolePrompts.split("\n").map((p) => p.trim()).filter(Boolean);
    if (gameplayType === "roleplay" && (roleName.trim().length < 2 || roleOpening.trim().length < 5 ||
      !prompts.length || prompts.some((p) => p.length < 5))) {
      toast.error("Lengkapi peran, pembukaan, dan pertanyaan roleplay.");
      return;
    }

    const nextStage = (selection: string | undefined, index: number) =>
      selection === "finish" ? null : selection || stages[index + 1]?.id || null;
    const formattedStages = stages.map((st, idx) => ({
      ...editingMission?.scenario?.stages.find((stage) => stage.id === st.id),
      id: st.id,
      title: st.title,
      situation: st.situation,
      choices: [
        {
          id: `${st.id}_a`,
          resourceDelta: { trust: 12, morale: 10, budget: -6, sustainability: 10, time: -10 },
          skillImpacts: { Collaboration: 88, Communication: 86, "Decision Quality": 86 },
          requiresReasoning: true,
          reasoningPrompt: "Explain how your decision balances stakeholder needs and long-term outcomes.",
          ...editingMission?.scenario?.stages.find((stage) => stage.id === st.id)?.choices[0],
          label: st.choiceALabel,
          description: st.choiceALabel,
          consequenceText: st.choiceAConsequence,
          nextStageId: nextStage(st.nextA, idx),
        },
        {
          id: `${st.id}_b`,
          resourceDelta: { trust: -8, morale: -6, budget: -10, sustainability: 4, time: -6 },
          skillImpacts: { "Decision Quality": 60, Adaptability: 65 },
          requiresReasoning: true,
          reasoningPrompt: "What risk did you accept by choosing this trade-off?",
          ...editingMission?.scenario?.stages.find((stage) => stage.id === st.id)?.choices[1],
          label: st.choiceBLabel,
          description: st.choiceBLabel,
          consequenceText: st.choiceBConsequence,
          nextStageId: nextStage(st.nextB, idx),
        },
        ...(editingMission?.scenario?.stages.find((stage) => stage.id === st.id)?.choices.slice(2) ?? []),
      ],
    }));

    const res = await fetch("/api/missions", {
      method: editingMission ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...(editingMission ? { id: editingMission.id, action: "update" } : {}),
        title,
        subtitle: subtitle || title,
        description,
        category,
        gameplayType,
        difficulty,
        mode,
        durationMinutes: Number(durationMinutes),
        maxPlayers: mode === "individual" ? 1 : 6,
        skills: skillsInput.split(",").map((s) => s.trim()).filter(Boolean),
        learningObjectives: editingMission?.learningObjectives ?? ["Evaluate stakeholder trade-offs", "Articulate written reasoning under constraints"],
        status,
        stages: formattedStages,
        quizQuestions: gameplayType === "quiz" ? questions : undefined,
        roleplayConfig: gameplayType === "roleplay" ? { role: roleName, opening: roleOpening, prompts } : undefined,
        coverImageUrl: coverUrl || undefined,
        xpPerCorrect: gameplayType === "quiz" ? xpPerCorrect : undefined,
      }),
    });
    const d = await res.json();
    if (!res.ok) {
      toast.error(d.error || "Could not save mission");
      return;
    }
    toast.success(status === "published" ? "Mission published directly to Game Center!" : "Draft saved!");
    cancelEdit();
    loadMissions();
  }

  async function mutateMission(id: string, payload: Record<string, string>) {
    const res = await fetch("/api/missions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...payload }),
    });
    if (res.ok) {
      toast.success("Mission updated");
      loadMissions();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Badge><Wand2 className="h-3.5 w-3.5" /> No-Code Scenario Builder</Badge>
          <h1 className="font-heading text-3xl font-extrabold mt-1">Visual Mission Creator</h1>
          <p className="text-sm text-[#6C5D85]">Design custom branching simulations with consequences and publish straight into the Game Center.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {editingMission && <Button variant="outline" onClick={cancelEdit}>Cancel editing</Button>}
          <Button variant="outline" onClick={() => setPreviewOpen(true)}><Eye className="h-4 w-4" /> Preview</Button>
          <Button variant="secondary" onClick={() => saveMission("draft")}>Save Draft</Button>
          <Button onClick={() => saveMission("published")}><Rocket className="h-4 w-4" /> Publish Mission</Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Mission Metadata</CardTitle>
            <CardDescription>Configure how your simulation appears in the Game Center</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Jenis permainan</Label>
                <Select value={gameplayType} disabled={Boolean(editingMission)}
                  onChange={(e) => setGameplayType(e.target.value as "scenario" | "quiz" | "roleplay")}>
                  <option value="scenario">Simulasi skenario</option><option value="quiz">Quiz Battle</option>
                  <option value="roleplay">Roleplay</option>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Mission Title</Label>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Ethical AI Launch" />
              </div>
              <div className="space-y-1.5">
                <Label>Category</Label>
                <Select value={category} onChange={(e) => setCategory(e.target.value)}>
                  <option>Workplace & HR</option>
                  <option>Sustainability</option>
                  <option>Career Readiness</option>
                  <option>Entrepreneurship</option>
                  <option>Crisis Management</option>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Short Subtitle</Label>
              <Input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} placeholder="One-line summary for game cards" />
            </div>
            <div className="space-y-1.5">
              <Label>Mission Brief / Description</Label>
              <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Set the context, role, and high-level tension..." />
            </div>
            <div className="grid sm:grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label>Difficulty</Label>
                <Select value={difficulty} onChange={(e) => setDifficulty(e.target.value as "beginner" | "intermediate" | "advanced")}>
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Mode</Label>
                <Select value={mode} onChange={(e) => setMode(e.target.value as "individual" | "multiplayer" | "both")}>
                  <option value="both">Solo & Multiplayer</option>
                  <option value="individual">Individual Only</option>
                  <option value="multiplayer">Multiplayer Only</option>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Minutes</Label>
                <Input type="number" min={5} max={120} value={durationMinutes} onChange={(e) => setDurationMinutes(Number(e.target.value))} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Target Skills (comma-separated)</Label>
              <Input value={skillsInput} onChange={(e) => setSkillsInput(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Sampul game</Label>
              <Input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploadingCover}
                onChange={(e) => { void uploadCover(e.target.files?.[0]); }} />
              <p className="text-xs text-[#6C5D85]">{uploadingCover ? "Mengunggah…" : "JPEG, PNG, atau WebP hingga 2 MB."}</p>
              {coverUrl && <div className="space-y-2"><img src={coverUrl} alt="Pratinjau sampul" className="h-24 w-40 rounded-xl object-cover" />
                <Button size="sm" variant="outline" onClick={() => setCoverUrl("")}>Hapus sampul</Button></div>}
            </div>
            {gameplayType === "quiz" && <div className="space-y-1.5">
              <Label>XP per jawaban benar</Label><Input type="number" min={0} max={1000} value={xpPerCorrect}
                onChange={(e) => setXpPerCorrect(Number(e.target.value))} />
            </div>}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Your Custom Missions ({missions.length})</CardTitle>
            <CardDescription>Manage drafts, duplicate, publish, or archive</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {missions.length === 0 ? (
              <p className="text-xs text-[#7A7094] py-4">Custom missions you build will appear here and become playable in the Game Center when published.</p>
            ) : (
              missions.map((m) => (
                <div key={m.id} className="rounded-xl border border-[#E2DAF4] p-3.5 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-bold text-sm">{m.title}</p>
                      <p className="text-[11px] text-[#6C5D85]">{m.category} · {m.durationMinutes}m</p>
                    </div>
                    <Badge variant={m.status === "published" ? "success" : m.status === "archived" ? "neutral" : "warning"} className="capitalize">
                      {m.status}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(m.scenario || m.roleplay || m.gameplayType === "quiz") && <Button size="sm" variant="outline" onClick={() => beginEdit(m)}>Edit</Button>}
                    <Button size="sm" variant="outline" onClick={() => mutateMission(m.id, { action: "duplicate" })}>
                      <Copy className="h-3 w-3" /> Duplicate
                    </Button>
                    {m.status !== "published" && (
                      <Button size="sm" variant="success" onClick={() => mutateMission(m.id, { status: "published" })}>
                        Publish
                      </Button>
                    )}
                    {m.status !== "archived" && (
                      <Button size="sm" variant="ghost" onClick={() => mutateMission(m.id, { status: "archived" })}>
                        <Archive className="h-3 w-3" /> Archive
                      </Button>
                    )}
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Visual Scenario Stage Builder */}
      {gameplayType === "roleplay" ? <Card>
        <CardHeader><CardTitle>Editor Roleplay</CardTitle><CardDescription>Susun percakapan latihan secara berurutan.</CardDescription></CardHeader>
        <CardContent className="space-y-3">
          <Label>Peran pemain</Label><Input value={roleName} onChange={(e) => setRoleName(e.target.value)} placeholder="Contoh Pemimpin Tim" />
          <Label>Pesan pembukaan</Label><Textarea value={roleOpening} onChange={(e) => setRoleOpening(e.target.value)} />
          <Label>Pertanyaan lanjutan, satu per baris</Label><Textarea rows={8} value={rolePrompts} onChange={(e) => setRolePrompts(e.target.value)} />
        </CardContent>
      </Card> : gameplayType === "quiz" ? <QuizQuestionEditor questions={questions} onChange={setQuestions} /> : <Card>
        <CardHeader className="flex-row items-center justify-between">
          <div>
            <CardTitle>Scenario Stages & Branching Consequences</CardTitle>
            <CardDescription>Each choice triggers contextual feedback and requires written learner reasoning</CardDescription>
          </div>
          <Button size="sm" variant="outline" onClick={addStage}>
            <Plus className="h-4 w-4" /> Add Stage
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {stages.map((st, idx) => (
            <div key={st.id} className="rounded-2xl border border-[#E6DCF8] bg-[#F5F2FB] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <Badge>Stage {idx + 1}</Badge>
                {stages.length > 1 && (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-[#DC5473]"
                    onClick={() => setStages((prev) => prev.filter((item) => item.id !== st.id).map((item) => ({
                      ...item,
                      nextA: item.nextA === st.id ? "" : item.nextA,
                      nextB: item.nextB === st.id ? "" : item.nextB,
                    })))}
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </Button>
                )}
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs">Stage Title</Label>
                  <Input
                    value={st.title}
                    onChange={(e) => setStages((prev) => prev.map((it) => (it.id === st.id ? { ...it, title: e.target.value } : it)))}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Situation Prompt</Label>
                  <Input
                    value={st.situation}
                    onChange={(e) => setStages((prev) => prev.map((it) => (it.id === st.id ? { ...it, situation: e.target.value } : it)))}
                  />
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-3">
                <div className="rounded-xl bg-white border border-[#E2DAF4] p-3 space-y-2">
                  <p className="text-[11px] font-bold text-[#2FA884]">Choice A (Balanced)</p>
                  <Input
                    value={st.choiceALabel}
                    onChange={(e) => setStages((prev) => prev.map((it) => (it.id === st.id ? { ...it, choiceALabel: e.target.value } : it)))}
                    placeholder="Action label"
                  />
                  <Input
                    value={st.choiceAConsequence}
                    onChange={(e) => setStages((prev) => prev.map((it) => (it.id === st.id ? { ...it, choiceAConsequence: e.target.value } : it)))}
                    placeholder="Dynamic consequence"
                  />
                  <Select aria-label="Choice A next stage" value={st.nextA ?? ""} onChange={(e) =>
                    setStages((prev) => prev.map((it) => it.id === st.id ? { ...it, nextA: e.target.value } : it))}>
                    <option value="">Next in order</option><option value="finish">Finish simulation</option>
                    {stages.filter((item) => item.id !== st.id).map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
                  </Select>
                </div>
                <div className="rounded-xl bg-white border border-[#E2DAF4] p-3 space-y-2">
                  <p className="text-[11px] font-bold text-[#E5A13B]">Choice B (Trade-off)</p>
                  <Input
                    value={st.choiceBLabel}
                    onChange={(e) => setStages((prev) => prev.map((it) => (it.id === st.id ? { ...it, choiceBLabel: e.target.value } : it)))}
                    placeholder="Action label"
                  />
                  <Input
                    value={st.choiceBConsequence}
                    onChange={(e) => setStages((prev) => prev.map((it) => (it.id === st.id ? { ...it, choiceBConsequence: e.target.value } : it)))}
                    placeholder="Dynamic consequence"
                  />
                  <Select aria-label="Choice B next stage" value={st.nextB ?? ""} onChange={(e) =>
                    setStages((prev) => prev.map((it) => it.id === st.id ? { ...it, nextB: e.target.value } : it))}>
                    <option value="">Next in order</option><option value="finish">Finish simulation</option>
                    {stages.filter((item) => item.id !== st.id).map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
                  </Select>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>}

      <Dialog open={previewOpen} onOpenChange={setPreviewOpen} title={`Preview: ${title || "Untitled Mission"}`} description={subtitle || "Learner view preview"} maxWidth="max-w-2xl">
        <div className="space-y-4">
          <p className="text-sm text-[#4C3D70]">{description || "Add a mission description to preview the briefing."}</p>
          {gameplayType === "roleplay" ? <div className="space-y-2 rounded-xl bg-[#EFEAF9] p-3">
            <b>{roleName || "Peran pemain"}</b><p>{roleOpening}</p>
            {rolePrompts.split("\n").filter(Boolean).map((prompt, i) => <p key={i}>{i + 1}. {prompt}</p>)}
          </div> : gameplayType === "quiz" ? questions.map((q) => <div key={q.id} className="rounded-xl bg-[#EFEAF9] p-3">
            <b>{q.prompt || "Pertanyaan baru"}</b><p className="text-sm">{q.options.join(" · ")}</p>
          </div>) : stages.map((st) => (
            <div key={st.id} className="rounded-xl border border-[#E2DAF4] p-4 space-y-2">
              <p className="font-heading font-bold text-sm">{st.title}</p>
              <p className="text-xs text-[#6C5D85]">{st.situation}</p>
              <div className="grid sm:grid-cols-2 gap-2 pt-1 text-xs">
                <div className="rounded-lg bg-[#F4FCF9] p-2.5 border border-[#CBEBE1]"><strong>A:</strong> {st.choiceALabel}</div>
                <div className="rounded-lg bg-[#FFF9F0] p-2.5 border border-[#F6DFB5]"><strong>B:</strong> {st.choiceBLabel}</div>
              </div>
            </div>
          ))}
        </div>
      </Dialog>
    </div>
  );
}
