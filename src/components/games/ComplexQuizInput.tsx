"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/form-controls";
import type { QuizAnswer, QuizQuestion } from "@/lib/types";

export function ComplexQuizInput({ question, disabled, onSubmit }: {
  question: QuizQuestion; disabled: boolean; onSubmit: (answer: QuizAnswer) => void;
}) {
  const [values, setValues] = useState<number[]>(() =>
    question.type === "ordering" ? [2, 0, 3, 1].filter((i) => i < question.options.length) :
      question.type === "matching" ? question.options.map(() => -1) : []);
  if (question.type === "multiple_select") return <div className="space-y-3">
    <p className="text-xs text-[#6C5D85]">Pilih semua jawaban yang sesuai.</p>
    {question.options.map((option, index) => <label key={index} className="flex gap-3 rounded-xl border border-[#E2DAF4] p-3">
      <input type="checkbox" disabled={disabled} checked={values.includes(index)}
        onChange={(e) => setValues(e.target.checked ? [...values, index] : values.filter((v) => v !== index))} />{option}
    </label>)}
    <Button disabled={disabled || !values.length} onClick={() => onSubmit(values)}>Kirim jawaban</Button>
  </div>;
  if (question.type === "matching") return <div className="space-y-3">
    <p className="text-xs text-[#6C5D85]">Pasangkan setiap item dengan jawaban yang sesuai.</p>
    {(question.matchPrompts ?? []).map((prompt, index) => <div key={index} className="grid items-center gap-2 sm:grid-cols-2">
      <span className="text-sm font-semibold">{prompt}</span>
      <Select disabled={disabled} value={values[index] ?? -1} onChange={(e) =>
        setValues(values.map((value, i) => i === index ? Number(e.target.value) : value))}>
        <option value={-1}>Pilih pasangan</option>
        {[...question.options.keys()].reverse().map((i) => <option key={i} value={i}
          disabled={values.includes(i) && values[index] !== i}>{question.options[i]}</option>)}
      </Select>
    </div>)}
    <Button disabled={disabled || values.includes(-1)} onClick={() => onSubmit(values)}>Kirim pasangan</Button>
  </div>;
  function move(index: number, delta: number) {
    const next = [...values];
    [next[index], next[index + delta]] = [next[index + delta], next[index]];
    setValues(next);
  }
  return <div className="space-y-3">
    <p className="text-xs text-[#6C5D85]">Susun langkah dari awal hingga akhir.</p>
    {values.map((value, index) => <div key={value} className="flex items-center gap-2 rounded-xl border border-[#E2DAF4] p-3">
      <b className="text-[#7E6AE0]">{index + 1}.</b><span className="flex-1 text-sm">{question.options[value]}</span>
      <Button size="sm" variant="outline" disabled={disabled || index === 0} onClick={() => move(index, -1)} aria-label="Naik"><ArrowUp className="h-4 w-4" /></Button>
      <Button size="sm" variant="outline" disabled={disabled || index === values.length - 1} onClick={() => move(index, 1)} aria-label="Turun"><ArrowDown className="h-4 w-4" /></Button>
    </div>)}
    <Button disabled={disabled} onClick={() => onSubmit(values)}>Kirim urutan</Button>
  </div>;
}

export function isComplexQuestion(question: QuizQuestion) {
  return question.type === "multiple_select" || question.type === "matching" || question.type === "ordering";
}
