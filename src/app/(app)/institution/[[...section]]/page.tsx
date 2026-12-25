"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Activity, Building2, Download, GraduationCap, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Institution, InstitutionProgram } from "@/lib/types";
import { ProgramEditor } from "@/components/institution/ProgramEditor";

interface Overview {
  institution: Institution | null;
  students: number;
  facilitators: number;
  evaluations: number;
  sessions: number;
  averageScore: number | null;
  skills: { name: string; score: number }[];
  members: { id: string; fullName: string; role: string }[];
}

const sections = [
  ["", "Overview"], ["students", "Students"], ["facilitators", "Facilitators"],
  ["programs", "Programs"], ["analytics", "Skill analytics"], ["reports", "Reports"],
];

export default function InstitutionPage() {
  const params = useParams<{ section?: string[] }>();
  const section = params.section?.[0] ?? "";
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<InstitutionProgram | "new" | null>(null);

  useEffect(() => {
    fetch("/api/institution/overview")
      .then((response) => {
        if (!response.ok) throw new Error("Unable to load overview");
        return response.json();
      })
      .then(setData)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="h-64 rounded-3xl bg-[#EFEAF8] animate-pulse" />;
  if (error) return <Card className="p-6">Unable to load institution data. Please refresh the page.</Card>;
  if (!data?.institution) return <Card className="p-6">No institution is linked to this account.</Card>;
  const institution = data.institution;
  const title = sections.find(([key]) => key === section)?.[1];
  if (!title) return <Card className="p-6">Section not found. <Link href="/institution">Return to overview</Link></Card>;

  function downloadReport() {
    if (!data?.institution) return;
    const rows = [
      ["Institution", data.institution.name], ["Students", data.students],
      ["Facilitators", data.facilitators], ["Sessions", data.sessions],
      ["Evaluations", data.evaluations], ["Average score", data.averageScore ?? ""],
      ...data.skills.map((skill) => [skill.name, skill.score]),
    ];
    const csv = rows.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "skillora-institution-report.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  function saveProgram(program: InstitutionProgram) {
    setData((previous) => {
      if (!previous?.institution) return previous;
      const programs = previous.institution.programs;
      const next = programs.some((item) => item.id === program.id)
        ? programs.map((item) => item.id === program.id ? program : item)
        : [...programs, program];
      return { ...previous, institution: { ...previous.institution, programs: next } };
    });
    setEditing(null);
  }

  return (
    <div className="space-y-6">
      <header>
        <Badge>Institution workspace</Badge>
        <h1 className="mt-2 font-heading text-3xl font-extrabold">{title}</h1>
        <p className="text-sm text-[#6C5D85]">{institution.name} · {institution.city}</p>
      </header>
      <nav className="flex flex-wrap gap-2" aria-label="Institution sections">
        {sections.map(([key, label]) => (
          <Link key={key} href={key ? `/institution/${key}` : "/institution"}
            className={`rounded-xl px-3 py-2 text-sm font-semibold ${key === section ? "bg-[#7E6AE0] text-white" : "bg-white text-[#321652]"}`}>
            {label}
          </Link>
        ))}
      </nav>
      {(!section || section === "reports") && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            ["Students", data.students, GraduationCap], ["Facilitators", data.facilitators, Users],
            ["Sessions", data.sessions, Building2], ["Average score", data.averageScore ?? "—", Activity],
          ].map(([label, value, Icon]) => {
            const MetricIcon = Icon as typeof Activity;
            return <Card key={String(label)} className="p-5">
              <MetricIcon className="mb-3 h-5 w-5 text-[#7E6AE0]" />
              <p className="text-xs text-[#6C5D85]">{String(label)}</p>
              <p className="font-heading text-2xl font-bold">{String(value)}</p>
            </Card>;
          })}
        </div>
      )}
      {(!section || section === "analytics") && (
        <Card>
          <CardHeader><CardTitle>Skill distribution</CardTitle>
            <CardDescription>Average scores across available evaluations.</CardDescription></CardHeader>
          <CardContent className="space-y-4">
            {!data.skills.length && <p className="text-sm text-[#6C5D85]">No evaluations yet.</p>}
            {data.skills.map((skill) => <div key={skill.name}>
              <div className="mb-1 flex justify-between text-sm"><span>{skill.name.replaceAll("_", " ")}</span><b>{skill.score}/100</b></div>
              <div className="h-2 rounded-full bg-[#EFEAF9]"><div className="h-full rounded-full bg-[#7E6AE0]" style={{ width: `${Math.min(100, skill.score)}%` }} /></div>
            </div>)}
          </CardContent>
        </Card>
      )}
      {(section === "students" || section === "facilitators") && (
        <Card><CardHeader><CardTitle>{title}</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {data.members.filter((member) => member.role === (section === "students" ? "student" : "facilitator"))
              .map((member) => <div key={member.id} className="rounded-xl bg-[#F5F2FB] p-3 text-sm font-medium">{member.fullName}</div>)}
            {!data.members.some((member) => member.role === (section === "students" ? "student" : "facilitator")) &&
              <p className="text-sm text-[#6C5D85]">No members in this group yet.</p>}
          </CardContent>
        </Card>
      )}
      {(!section || section === "programs") && (
        <Card><CardHeader><CardTitle>Programs</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <Button variant="outline" onClick={() => setEditing("new")}>Create program</Button>
            {editing && <ProgramEditor key={editing === "new" ? "new" : editing.id}
              program={editing === "new" ? undefined : editing} onSaved={saveProgram} onCancel={() => setEditing(null)} />}
            {!institution.programs.length && <p className="text-sm">No programs yet.</p>}
            {institution.programs.map((program) => <div key={program.id} className="rounded-xl border border-[#E2DAF4] p-4">
              <div className="flex items-center justify-between gap-2"><b>{program.name}</b><Badge>{program.status}</Badge></div>
              <p className="mt-1 text-sm text-[#6C5D85]">{program.department} · {program.enrolledCount} enrolled · {program.completionRate}% completion</p>
              <button className="mt-2 text-sm font-semibold text-[#7E6AE0]" onClick={() => setEditing(program)}>Edit program</button>
            </div>)}
          </CardContent>
        </Card>
      )}
      {section === "reports" && <Card className="p-5">
        <h2 className="font-heading text-lg font-bold">Aggregate report</h2>
        <p className="my-3 text-sm text-[#6C5D85]">Export institution totals and skill averages. Private wellbeing responses are excluded.</p>
        <Button onClick={downloadReport}><Download className="h-4 w-4" /> Download CSV</Button>
      </Card>}
    </div>
  );
}
