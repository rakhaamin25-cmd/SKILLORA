"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/form-controls";
import type { QuizQuestion } from "@/lib/types";
import { useState } from "react";

export function emptyQuizQuestion(id = `q_${crypto.randomUUID()}`): QuizQuestion {
  return { id, type: "multiple_choice", prompt: "", options: ["", "", "", ""], correctIndex: 0, explanation: "", seconds: 25 };
}

export function QuizQuestionEditor({ questions, onChange }: {
  questions: QuizQuestion[]; onChange: (questions: QuizQuestion[]) => void;
}) {
  const [uploading, setUploading] = useState<string | null>(null);
  function update(id: string, patch: Partial<QuizQuestion>) {
    onChange(questions.map((question) => question.id === id ? { ...question, ...patch } : question));
  }
  async function uploadImage(id: string, file?: File) {
    if (!file) return;
    setUploading(id);
    try {
      const form = new FormData();
      form.set("file", file);
      const response = await fetch("/api/missions/cover", { method: "POST", body: form });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unggahan gagal.");
      update(id, { imageUrl: data.url });
    } catch (error) {
      const { toast } = await import("sonner");
      toast.error(error instanceof Error ? error.message : "Unggahan gagal.");
    } finally { setUploading(null); }
  }
  return <Card>
    <CardHeader><CardTitle>Editor Quiz Battle</CardTitle>
      <CardDescription>Atur empat pilihan, jawaban benar, penjelasan, dan waktu tiap soal.</CardDescription></CardHeader>
    <CardContent className="space-y-4">
      {questions.map((question, index) => <div key={question.id} className="space-y-3 rounded-2xl border border-[#E2DAF4] bg-[#F5F2FB] p-4">
        <div className="flex items-center justify-between"><b>Soal {index + 1}</b>
          <Button size="sm" variant="outline" disabled={questions.length === 1}
            onClick={() => onChange(questions.filter((item) => item.id !== question.id))}>Hapus soal</Button></div>
        <Label>Jenis soal</Label>
        <Select value={question.type ?? "multiple_choice"} onChange={(e) => {
          const type = e.target.value as QuizQuestion["type"];
          const count = type === "true_false" ? 2 : 4;
          update(question.id, { type, correctIndex: 0, correctIndices: [0],
            options: type === "true_false" ? ["Benar", "Salah"] : Array.from({ length: count }, (_, i) => question.options[i] ?? ""),
            matchPrompts: ["", "", "", ""], correctOrder: [0, 1, 2, 3] });
        }}>
          <option value="multiple_choice">Pilihan ganda</option><option value="true_false">Benar / salah</option>
          <option value="multiple_select">Pilihan jamak</option><option value="scenario">Keputusan skenario</option>
          <option value="matching">Menjodohkan</option><option value="ordering">Mengurutkan</option>
        </Select>
        <Label>Pertanyaan</Label>
        <Textarea value={question.prompt} onChange={(e) => update(question.id, { prompt: e.target.value })} />
        <Label>Gambar soal (opsional)</Label>
        <Input type="file" accept="image/png,image/jpeg,image/webp" disabled={uploading !== null}
          onChange={(e) => uploadImage(question.id, e.target.files?.[0])} />
        {uploading === question.id && <p className="text-xs">Mengunggah…</p>}
        {question.imageUrl && <div className="space-y-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={question.imageUrl} alt="Pratinjau gambar soal" className="max-h-36 rounded-xl" />
          <Button size="sm" variant="outline" onClick={() => update(question.id, { imageUrl: undefined })}>Hapus gambar</Button>
        </div>}
        <p className="text-xs text-[#6C5D85]">{question.type === "ordering" ? "Masukkan pilihan dalam urutan yang benar." :
          question.type === "matching" ? "Masukkan item dan pasangannya pada baris yang sama." :
          question.type === "multiple_select" ? "Centang semua jawaban yang benar." : "Pilih tombol radio untuk menandai jawaban benar."}</p>
        {question.options.map((option, optionIndex) => <div key={optionIndex} className="flex items-center gap-3">
          {question.type === "multiple_select" ? <input type="checkbox" aria-label="Jawaban benar"
            checked={(question.correctIndices ?? []).includes(optionIndex)} onChange={(e) => {
              const current = question.correctIndices ?? [];
              update(question.id, { correctIndices: e.target.checked ? [...current, optionIndex] : current.filter((i) => i !== optionIndex) });
            }} /> : question.type !== "matching" && question.type !== "ordering" && <input type="radio" name={question.id} aria-label={`Jawaban benar ${String.fromCharCode(65 + optionIndex)}`}
            checked={question.correctIndex === optionIndex} onChange={() => update(question.id, { correctIndex: optionIndex })} />
          }
          <span className="text-sm font-bold">{String.fromCharCode(65 + optionIndex)}</span>
          {question.type === "matching" && <Input value={question.matchPrompts?.[optionIndex] ?? ""} placeholder="Item"
            onChange={(e) => update(question.id, { matchPrompts: question.options.map((_, i) =>
              i === optionIndex ? e.target.value : question.matchPrompts?.[i] ?? "") })} />}
          <Input value={option} placeholder="Pilihan jawaban" onChange={(e) => update(question.id, {
            options: question.options.map((value, i) => i === optionIndex ? e.target.value : value),
          })} />
        </div>)}
        <Label>Penjelasan</Label>
        <Textarea value={question.explanation} onChange={(e) => update(question.id, { explanation: e.target.value })} />
        <Label>Waktu (detik)</Label>
        <Input type="number" min={5} max={120} value={question.seconds}
          onChange={(e) => update(question.id, { seconds: Number(e.target.value) })} />
      </div>)}
      <Button variant="outline" disabled={questions.length >= 100} onClick={() => onChange([...questions, emptyQuizQuestion()])}>Tambah soal</Button>
    </CardContent>
  </Card>;
}
