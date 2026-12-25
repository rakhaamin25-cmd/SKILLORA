"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/form-controls";
import { Card } from "@/components/ui/card";
import type { InstitutionProgram } from "@/lib/types";

export function ProgramEditor({ program, onSaved, onCancel }: {
  program?: InstitutionProgram;
  onSaved: (program: InstitutionProgram) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(program?.name ?? "");
  const [department, setDepartment] = useState(program?.department ?? "");
  const [cohort, setCohort] = useState(program?.cohort ?? "");
  const [status, setStatus] = useState<InstitutionProgram["status"]>(program?.status ?? "planned");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/institution/programs", {
        method: program ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: program?.id, name, department, cohort, status }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to save program");
      onSaved(result.program);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to save program");
    } finally {
      setBusy(false);
    }
  }

  return <Card className="p-5">
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <h2 className="font-heading text-lg font-bold sm:col-span-2">{program ? "Edit program" : "Create program"}</h2>
      <div className="space-y-1"><Label htmlFor="program-name">Program name</Label>
        <Input id="program-name" required minLength={3} maxLength={100} value={name} onChange={(e) => setName(e.target.value)} /></div>
      <div className="space-y-1"><Label htmlFor="program-department">Department</Label>
        <Input id="program-department" required minLength={2} maxLength={100} value={department} onChange={(e) => setDepartment(e.target.value)} /></div>
      <div className="space-y-1"><Label htmlFor="program-cohort">Cohort</Label>
        <Input id="program-cohort" required maxLength={60} value={cohort} onChange={(e) => setCohort(e.target.value)} /></div>
      <div className="space-y-1"><Label htmlFor="program-status">Status</Label>
        <Select id="program-status" value={status} onChange={(e) => setStatus(e.target.value as InstitutionProgram["status"])}>
          <option value="planned">Planned</option><option value="active">Active</option><option value="completed">Completed</option>
        </Select></div>
      {error && <p role="alert" className="text-sm text-red-700 sm:col-span-2">{error}</p>}
      <div className="flex gap-2 sm:col-span-2"><Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save program"}</Button>
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button></div>
    </form>
  </Card>;
}
