import type { EvaluationDimension, RubricCriterion } from "@/lib/types";

export const EVALUATION_DIMENSIONS: EvaluationDimension[] = [
  "Decision Quality",
  "Critical Thinking",
  "Communication",
  "Collaboration",
  "Leadership",
  "Problem Solving",
  "Adaptability",
  "Creativity",
  "Reflection",
];

export const SKILL_LABELS: Record<string, string> = {
  communication: "Communication",
  collaboration: "Collaboration",
  leadership: "Leadership",
  critical_thinking: "Critical Thinking",
  problem_solving: "Problem Solving",
  creativity: "Creativity",
  decision_making: "Decision Making",
  adaptability: "Adaptability",
  emotional_awareness: "Emotional Awareness",
  professional_readiness: "Professional Readiness",
};

export const DIMENSION_FEEDBACK: Record<
  EvaluationDimension,
  { strong: string; improve: string; recommendedGame: string }
> = {
  "Decision Quality": {
    strong: "Kamu konsisten menimbang konsekuensi jangka pendek dan jangka panjang sebelum memutuskan.",
    improve: "Latih pemetaan trade-off (biaya vs dampak vs risiko) sebelum mengunci satu keputusan.",
    recommendedGame: "business-startup",
  },
  "Critical Thinking": {
    strong: "Analisis masalahmu berbasis bukti dan tidak langsung menerima asumsi pertama.",
    improve: "Uji asumsi dengan bertanya 'bukti apa yang mendukung ini?' serta pertimbangkan alternatif.",
    recommendedGame: "business-startup",
  },
  Communication: {
    strong: "Penyampaian argumenmu jelas, empatik, dan mudah dipahami berbagai pemangku kepentingan.",
    improve: "Susun penjelasan dengan struktur konteks → tindakan → hasil agar pesan lebih tajam.",
    recommendedGame: "job-interview",
  },
  Collaboration: {
    strong: "Kamu aktif membangun rasa kepemilikan bersama dan mendengarkan sudut pandang tim.",
    improve: "Libatkan pihak terdampak lebih awal dan jelaskan bagaimana keputusan membantu tim bersama.",
    recommendedGame: "workplace-conflict",
  },
  Leadership: {
    strong: "Kamu berani mengambil tanggung jawab sambil menjaga ketenangan dan arah tim.",
    improve: "Seimbangkan ketegasan arah dengan delegasi peran serta ruang mendengar suara anggota.",
    recommendedGame: "crisis-management",
  },
  "Problem Solving": {
    strong: "Kamu mampu mengurai masalah kompleks menjadi langkah solusi yang terukur dan realistis.",
    improve: "Identifikasi akar masalah utama dulu sebelum melompat ke solusi instan.",
    recommendedGame: "sustainable-campus",
  },
  Adaptability: {
    strong: "Kamu tetap tenang dan mampu menyesuaikan strategi saat situasi mendadak berubah.",
    improve: "Siapkan rencana cadangan singkat ketika anggaran, waktu, atau data berubah di tengah jalan.",
    recommendedGame: "crisis-management",
  },
  Creativity: {
    strong: "Ide-idemu segar dan memadukan keterbatasan nyata dengan pendekatan yang menarik.",
    improve: "Eksplorasi minimal 2–3 alternatif berbeda sebelum memilih solusi paling konvensional.",
    recommendedGame: "sustainable-campus",
  },
  Reflection: {
    strong: "Kamu jujur mengevaluasi proses, dampak, dan pelajaran untuk perbaikan berikutnya.",
    improve: "Tambahkan ukuran keberhasilan nyata dan satu kebiasaan yang ingin kamu ubah ke depannya.",
    recommendedGame: "career-journey",
  },
};

export function createDefaultRubric(dimensions: EvaluationDimension[]): RubricCriterion[] {
  const count = dimensions.length || 3;
  const baseWeight = Math.floor(100 / count);
  return dimensions.map((dimension, idx) => ({
    id: `rub_${dimension.toLowerCase().replace(/\s+/g, "_")}_${idx}`,
    dimension,
    indicator: `Menunjukkan ${dimension.toLowerCase()} melalui pilihan keputusan, alasan tertulis, dan kesadaran dampak.`,
    weight: idx === count - 1 ? 100 - baseWeight * (count - 1) : baseWeight,
    maxScore: 100,
    descriptions: {
      developing: `Bukti ${dimension.toLowerCase()} masih terbatas; keputusan cenderung reaktif tanpa menimbang trade-off.`,
      proficient: `Alasan cukup jelas dan menunjukkan pemahaman dasar ${dimension.toLowerCase()} serta dampak langsung.`,
      exemplary: `Secara konsisten menyeimbangkan dampak jangka pendek & panjang dengan ${dimension.toLowerCase()} yang matang.`,
    },
  }));
}

/**
 * Validates that rubric criterion weights are positive and sum to exactly 100%.
 */
export function validateRubricWeights(rubric: RubricCriterion[]): {
  valid: boolean;
  total: number;
  message: string;
} {
  if (!rubric.length) {
    return { valid: false, total: 0, message: "Rubrik harus memiliki minimal satu kriteria." };
  }
  const hasInvalid = rubric.some((c) => !Number.isFinite(c.weight) || c.weight <= 0);
  const total = Math.round(rubric.reduce((sum, c) => sum + c.weight, 0) * 100) / 100;
  if (hasInvalid) {
    return { valid: false, total, message: "Setiap bobot kriteria rubrik harus lebih besar dari 0." };
  }
  if (Math.abs(total - 100) > 0.001) {
    return { valid: false, total, message: `Total bobot rubrik harus 100% (saat ini ${total}%).` };
  }
  return { valid: true, total, message: "Total bobot rubrik valid (100%)." };
}

/**
 * Normalizes arbitrary positive criterion weights so they sum to exactly 100%.
 */
export function normalizeRubricWeights(rubric: RubricCriterion[]): RubricCriterion[] {
  if (!rubric.length) return [];
  const rawTotal = rubric.reduce((s, c) => s + Math.max(1, c.weight), 0);
  let assigned = 0;
  return rubric.map((c, idx) => {
    if (idx === rubric.length - 1) {
      return { ...c, weight: Math.max(1, 100 - assigned) };
    }
    const w = Math.max(1, Math.round((Math.max(1, c.weight) / rawTotal) * 100));
    assigned += w;
    return { ...c, weight: w };
  });
}
