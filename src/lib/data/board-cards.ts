export type BoardSkill =
  | "communication"
  | "collaboration"
  | "leadership"
  | "problem_solving"
  | "creativity";

export const BOARD_SKILLS: BoardSkill[] = [
  "communication",
  "collaboration",
  "leadership",
  "problem_solving",
  "creativity",
];

export const BOARD_SKILL_LABELS: Record<BoardSkill, string> = {
  communication: "Communication",
  collaboration: "Collaboration",
  leadership: "Leadership",
  problem_solving: "Problem Solving",
  creativity: "Creativity",
};

export interface ScenarioCard {
  id: string; // e.g. "mission-01"
  code: string; // e.g. "SCN-01"
  title: string;
  subtitle: string;
  contextPrompt: string;
  themeColor: string;
  gradientClass: string;
  initialBudget: number;
  durationMinutes: number;
}

export interface ChallengeCard {
  id: string; // e.g. "chg-comm-01"
  code: string; // e.g. "CHG-COMM-01"
  skill: BoardSkill;
  title: string;
  instructionTemplate: string; // supports {{missionTitle}}
  durationSeconds: number;
  basePoints: number;
  /** Rubric weights for the 5 soft skills — must ALWAYS sum to exactly 100 */
  rubricWeights: Record<BoardSkill, number>;
}

export type SurpriseEffectType = "twist_event" | "time_pressure" | "bonus_support";

export interface SurpriseCard {
  id: string; // e.g. "sur-01"
  code: string; // e.g. "SUR-01"
  effectType: SurpriseEffectType;
  title: string;
  modifierTemplate: string; // supports {{missionTitle}}
  budgetDelta: number; // negative reduces budget (e.g. -150000 or -250000), positive adds
  budgetPercentDelta?: number; // e.g. -20 for -20%
  timeDeltaSeconds: number; // e.g. -60 or +90
  adaptationBonusPoints: number;
}

export interface TeamSubmission {
  teamId: string;
  teamName: string;
  cardCode: string; // e.g. "CHG-COMM-01"
  skill: string;
  scannedAt: string; // Timestamp saat scan QR (anti-curang)
  submittedAt: string; // Timestamp saat klik kirim
  durationSeconds: number; // Otomatis dihitung: submittedAt - scannedAt
  isAnomaly: boolean; // true jika durasi < 60 detik
  answer: {
    rootCause: string;
    solution: string;
    estimatedBudget: number;
  };
  grading?: {
    scores: {
      communication: number; // 1 - 5
      collaboration: number;
      leadership: number;
      problem_solving: number;
      creativity: number;
    };
    adaptationBonus: number; // Poin bonus Surprise Card
    feedback: string;
  };
}

export const SCENARIO_CARDS: ScenarioCard[] = [
  {
    id: "mission-01",
    code: "SCN-01",
    title: "Sustainable Campus",
    subtitle: "Pengelolaan Sampah & Energi Kampus",
    contextPrompt:
      "Universitas menghasilkan 20 kg sampah plastik dan organik setiap hari. Kelompok Anda diberikan anggaran awal Rp500.000 untuk mengurangi timbulan sampah secara nyata dengan kolaborasi lintas tenant kantin dan mahasiswa.",
    themeColor: "#2FA884",
    gradientClass: "from-[#2FA884] to-[#56C2A3]",
    initialBudget: 500_000,
    durationMinutes: 30,
  },
  {
    id: "mission-02",
    code: "SCN-02",
    title: "Startup Launch Crisis",
    subtitle: "Gangguan Peluncuran Produk Digital",
    contextPrompt:
      "Startup edtech mahasiswa Anda menghadapi lonjakan bug kritis 48 jam sebelum demo day investor. Dengan anggaran darurat Rp750.000, kelompok harus menjaga kepercayaan pengguna, menstabilkan tim, dan tetap meluncurkan solusi terbaik.",
    themeColor: "#7E6AE0",
    gradientClass: "from-[#7E6AE0] to-[#EC89B0]",
    initialBudget: 750_000,
    durationMinutes: 30,
  },
  {
    id: "mission-03",
    code: "SCN-03",
    title: "Smart Community Market",
    subtitle: "Digitalisasi UMKM Lokal Ramah Lingkungan",
    contextPrompt:
      "Pasar komunitas lokal ingin meningkatkan penjualan anak muda sambil beralih ke transaksi nontunai dan kemasan ramah lingkungan. Kelompok Anda mengelola modal program Rp600.000 selama satu bulan uji coba.",
    themeColor: "#E5A13B",
    gradientClass: "from-[#E5A13B] to-[#F28AB2]",
    initialBudget: 600_000,
    durationMinutes: 30,
  },
];

export const CHALLENGE_CARDS: ChallengeCard[] = [
  {
    id: "chg-comm-01",
    code: "CHG-COMM-01",
    skill: "communication",
    title: "Pesan Klarifikasi Stakeholder",
    instructionTemplate:
      "Dalam misi \"{{missionTitle}}\", susun pesan klarifikasi 1 menit untuk meyakinkan tenant/stakeholder yang khawatir kebijakan baru akan menambah beban mereka. Sertakan akar kekhawatiran, manfaat bersama, dan ajakan berdialog.",
    durationSeconds: 300,
    basePoints: 40,
    rubricWeights: {
      communication: 55,
      collaboration: 20,
      leadership: 10,
      problem_solving: 10,
      creativity: 5,
    },
  },
  {
    id: "chg-comm-02",
    code: "CHG-COMM-02",
    skill: "communication",
    title: "Pitch Eksekutif 90 Detik",
    instructionTemplate:
      "Buat ringkasan presentasi singkat kepada pimpinan terkait progres \"{{missionTitle}}\". Fokus pada masalah paling mendesak, solusi yang dipilih, serta alokasi anggaran paling efisien.",
    durationSeconds: 240,
    basePoints: 40,
    rubricWeights: {
      communication: 50,
      leadership: 20,
      problem_solving: 15,
      collaboration: 10,
      creativity: 5,
    },
  },
  {
    id: "chg-collab-01",
    code: "CHG-COLLAB-01",
    skill: "collaboration",
    title: "Kesepakatan Lintas Tim",
    instructionTemplate:
      "Dua kelompok mitra memiliki prioritas berbeda dalam \"{{missionTitle}}\". Rancang mekanisme pembagian peran dan jadwal evaluasi bersama agar semua pihak merasa memiliki proyek ini.",
    durationSeconds: 300,
    basePoints: 40,
    rubricWeights: {
      collaboration: 55,
      communication: 20,
      leadership: 10,
      problem_solving: 10,
      creativity: 5,
    },
  },
  {
    id: "chg-lead-01",
    code: "CHG-LEAD-01",
    skill: "leadership",
    title: "Keputusan Prioritas di Bawah Tekanan",
    instructionTemplate:
      "Tim Anda berbeda pendapat dan tenggat waktu \"{{missionTitle}}\" tinggal sebentar. Sebagai pemimpin, tentukan prioritas utama, alasan objektifnya, serta langkah memotivasi anggota yang kelelahan.",
    durationSeconds: 300,
    basePoints: 45,
    rubricWeights: {
      leadership: 55,
      problem_solving: 15,
      communication: 15,
      collaboration: 10,
      creativity: 5,
    },
  },
  {
    id: "chg-ps-01",
    code: "CHG-PS-01",
    skill: "problem_solving",
    title: "Analisis Akar Masalah & Solusi",
    instructionTemplate:
      "Identifikasi minimal 3 akar masalah utama dalam \"{{missionTitle}}\" dan rancang 3 opsi solusi paling realistis lengkap dengan estimasi anggaran yang tidak melampaui sisa dana tim.",
    durationSeconds: 360,
    basePoints: 45,
    rubricWeights: {
      problem_solving: 55,
      creativity: 15,
      leadership: 10,
      collaboration: 10,
      communication: 10,
    },
  },
  {
    id: "chg-crea-01",
    code: "CHG-CREA-01",
    skill: "creativity",
    title: "Kampanye Kreatif Berbiaya Rendah",
    instructionTemplate:
      "Rancang satu ide kampanye kreatif atau inovasi digital hemat biaya untuk meningkatkan partisipasi audiens dalam \"{{missionTitle}}\". Jelaskan kenapa ide ini menarik dan mudah ditiru.",
    durationSeconds: 300,
    basePoints: 40,
    rubricWeights: {
      creativity: 55,
      problem_solving: 15,
      communication: 15,
      collaboration: 10,
      leadership: 5,
    },
  },
];

export const SURPRISE_CARDS: SurpriseCard[] = [
  {
    id: "sur-01",
    code: "SUR-01",
    effectType: "twist_event",
    title: "Pemotongan Anggaran 50%!",
    modifierTemplate:
      "Kondisi tak terduga pada \"{{missionTitle}}\": sponsor utama menunda pencairan dana! Anggaran tim dipotong 50%. Sesuaikan strategi tanpa menghilangkan tujuan utama proyek.",
    budgetDelta: 0,
    budgetPercentDelta: -50,
    timeDeltaSeconds: 0,
    adaptationBonusPoints: 15,
  },
  {
    id: "sur-02",
    code: "SUR-02",
    effectType: "time_pressure",
    title: "Perubahan Jadwal Mendadak!",
    modifierTemplate:
      "Pimpinan memajukan sesi presentasi \"{{missionTitle}}\"! Waktu pengerjaan berkurang 60 detik dan anggaran terpotong Rp50.000 untuk biaya logistik cepat.",
    budgetDelta: -50_000,
    timeDeltaSeconds: -60,
    adaptationBonusPoints: 15,
  },
  {
    id: "sur-03",
    code: "SUR-03",
    effectType: "bonus_support",
    title: "Hibah Dukungan Komunitas!",
    modifierTemplate:
      "Kabar baik untuk \"{{missionTitle}}\"! Komunitas alumni tertarik mendukung proyek Anda dengan tambahan dana Rp150.000 dan tambahan waktu diskusi 90 detik.",
    budgetDelta: 150_000,
    timeDeltaSeconds: 90,
    adaptationBonusPoints: 10,
  },
];

export function renderCardTemplate(template: string, missionTitle: string): string {
  return template.replace(/\{\{missionTitle\}\}/g, missionTitle);
}

export function validateChallengeRubricWeights(card: ChallengeCard): {
  valid: boolean;
  total: number;
} {
  const total = Object.values(card.rubricWeights).reduce((s, v) => s + v, 0);
  return { valid: total === 100, total };
}

export function findBoardCardByCode(code: string):
  | { type: "scenario"; card: ScenarioCard }
  | { type: "challenge"; card: ChallengeCard }
  | { type: "surprise"; card: SurpriseCard }
  | null {
  const norm = code.trim().toUpperCase();
  const s = SCENARIO_CARDS.find((c) => c.code.toUpperCase() === norm || c.id.toUpperCase() === norm);
  if (s) return { type: "scenario", card: s };
  const ch = CHALLENGE_CARDS.find((c) => c.code.toUpperCase() === norm || c.id.toUpperCase() === norm);
  if (ch) return { type: "challenge", card: ch };
  const su = SURPRISE_CARDS.find((c) => c.code.toUpperCase() === norm || c.id.toUpperCase() === norm);
  if (su) return { type: "surprise", card: su };
  return null;
}

export function buildCardScanUrl(
  baseUrl: string,
  entry:
    | { type: "scenario"; card: ScenarioCard }
    | { type: "challenge"; card: ChallengeCard }
    | { type: "surprise"; card: SurpriseCard }
): string {
  const cleanBase = baseUrl.replace(/\/$/, "");
  if (entry.type === "scenario") {
    return `${cleanBase}/board/scan?type=scenario&id=${encodeURIComponent(entry.card.id)}`;
  }
  if (entry.type === "challenge") {
    return `${cleanBase}/board/scan?type=challenge&skill=${encodeURIComponent(entry.card.skill)}&id=${encodeURIComponent(entry.card.id)}`;
  }
  return `${cleanBase}/board/scan?type=surprise&id=${encodeURIComponent(entry.card.id)}`;
}

export function formatRupiah(amount: number): string {
  const sign = amount < 0 ? "-" : "";
  return `${sign}Rp${Math.abs(Math.round(amount)).toLocaleString("id-ID")}`;
}
