const labels: Record<string, string> = {
  Overview: "Ringkasan", "Game Center": "Pusat Game", Multiplayer: "Multiplayer",
  "Assessment Center": "Pusat Asesmen", "My Skill Profile": "Profil Skill",
  "Development Plan": "Rencana Pengembangan", "Mission History": "Riwayat Misi",
  Achievements: "Pencapaian", Settings: "Pengaturan", Sessions: "Sesi",
  "Game Library": "Koleksi Game", Participants: "Peserta", Teams: "Tim",
  "Mission Creator": "Pembuat Misi", "Live Monitoring": "Pemantauan Langsung",
  "Evaluation Center": "Pusat Evaluasi", Reports: "Laporan", Students: "Mahasiswa",
  Facilitators: "Fasilitator", Programs: "Program", "Skill Analytics": "Analitik Skill",
  "User Directory": "Daftar Pengguna", Institutions: "Institusi", "Content & Games": "Konten & Game",
  Subscriptions: "Langganan", "System Analytics": "Analitik Sistem",
  scenario: "Skenario", roleplay: "Roleplay", board_game: "Board Game", quiz: "Quiz Battle",
  beginner: "Pemula", intermediate: "Menengah", advanced: "Lanjutan",
  individual: "Individu", multiplayer: "Multiplayer", both: "Individu & Tim",
  Communication: "Komunikasi", Collaboration: "Kolaborasi", Leadership: "Kepemimpinan",
  "Critical Thinking": "Berpikir Kritis", "Problem Solving": "Pemecahan Masalah",
  Creativity: "Kreativitas", "Decision Making": "Pengambilan Keputusan",
  Adaptability: "Adaptasi", "Emotional Awareness": "Kesadaran Emosi",
  "Professional Readiness": "Kesiapan Profesional", "Career Awareness": "Wawasan Karier",
  Sustainability: "Keberlanjutan", "Workplace & HR": "Dunia Kerja & SDM",
  "Career Readiness": "Kesiapan Karier", Entrepreneurship: "Kewirausahaan",
  "Crisis Management": "Manajemen Krisis",
  "Decision Quality": "Kualitas Keputusan", "Teamwork": "Kerja Tim",
};

export function idLabel(value: string): string {
  return labels[value] ?? value;
}
