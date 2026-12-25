import type { EvaluationDimension, QuizQuestion } from "../types";

// Each entry: [prompt, bestOption, alt1, alt2, alt3, explanation, primaryCompetency, secondaryCompetency?]
type Entry = [
  string,
  string,
  string,
  string,
  string,
  string,
  EvaluationDimension,
  EvaluationDimension?
];

const banks: Record<string, Entry[]> = {
  "sustainable-campus": [
    ["Kantin menghasilkan banyak sampah plastik. Langkah awal terbaik?", "Ukur jenis dan volume sampah", "Larangan langsung tanpa data", "Tambah tempat sampah campuran", "Abaikan keluhan", "Data membantu menentukan sumber utama sampah.", "Problem Solving", "Critical Thinking"],
    ["Anggaran energi terbatas. Proyek mana diprioritaskan?", "Audit penggunaan dan pilih penghematan terukur", "Pilih alat termahal", "Ganti semua lampu tanpa hitung biaya", "Tunda seluruh evaluasi", "Audit menghubungkan biaya dengan manfaat.", "Decision Quality", "Critical Thinking"],
    ["Pedagang khawatir kehilangan pelanggan saat aturan baru berlaku.", "Libatkan pedagang dalam uji coba", "Abaikan kekhawatiran", "Umumkan denda tanpa diskusi", "Batalkan program selamanya", "Uji coba mengungkap kendala sebelum penerapan luas.", "Collaboration", "Communication"],
    ["Tempat daur ulang sering tercampur. Apa tindakanmu?", "Perjelas label dan ukur perubahan", "Tambah warna tanpa petunjuk", "Hapus semua tempat sampah", "Salahkan petugas", "Petunjuk yang jelas memudahkan pemilahan.", "Creativity", "Problem Solving"],
    ["Laporan penghematan air perlu bukti. Gunakan apa?", "Bandingkan meter sebelum dan sesudah", "Hitung jumlah poster", "Gunakan satu komentar", "Tebak persentasenya", "Pengukuran konsisten menunjukkan perubahan.", "Critical Thinking", "Reflection"],
    ["Program botol isi ulang kurang diminati.", "Tanyakan hambatan pengguna dan uji perbaikan", "Tambah slogan saja", "Hapus fasilitas segera", "Anggap semua sudah puas", "Umpan balik membantu menemukan hambatan nyata.", "Adaptability", "Communication"],
    ["Vendor menawarkan bahan murah dengan dampak lingkungan belum jelas.", "Minta data dampak dan bandingkan siklus hidup", "Pilih harga terendah", "Pilih berdasarkan warna", "Tolak tanpa memeriksa", "Biaya dan dampak jangka panjang perlu dipertimbangkan.", "Decision Quality", "Critical Thinking"],
    ["Tim berbeda pendapat tentang target sampah.", "Sepakati target terukur bersama", "Pilih target pemimpin saja", "Hindari pembahasan", "Gunakan target tanpa ukuran", "Kesepakatan dan ukuran membantu koordinasi.", "Collaboration", "Leadership"],
    ["Acara kampus membutuhkan konsumsi besar.", "Rencanakan jumlah berdasarkan pendaftaran dan opsi isi ulang", "Pesan dua kali lipat tanpa data", "Gunakan kemasan sekali pakai tanpa pertimbangan", "Tiadakan air minum", "Perencanaan mengurangi sisa dan menjaga layanan.", "Problem Solving", "Creativity"],
    ["Uji coba gagal mencapai target. Apa berikutnya?", "Tinjau data dan sesuaikan pendekatan", "Sembunyikan hasil", "Ulangi tanpa perubahan", "Hentikan semua pengukuran", "Evaluasi membantu memperbaiki langkah berikutnya.", "Reflection", "Adaptability"],
  ],
  "workplace-conflict": [
    ["Dua rekan berselisih soal pembagian tugas. Mulai dari mana?", "Dengarkan kedua pihak dan petakan beban kerja", "Pilih pihak paling senior", "Tegur di depan umum", "Abaikan konflik", "Mendengar kedua pihak membantu memahami penyebab.", "Communication", "Collaboration"],
    ["Rapat memanas dan peserta saling memotong.", "Tetapkan giliran bicara dan rangkum isu", "Naikkan suara", "Akhiri tanpa tindak lanjut", "Biarkan saling menyalahkan", "Aturan percakapan membantu menjaga fokus.", "Leadership", "Communication"],
    ["Seorang anggota merasa kontribusinya diabaikan.", "Minta contoh dan akui kontribusinya", "Sebut ia terlalu sensitif", "Janjikan promosi", "Pindahkan tanpa diskusi", "Contoh konkret membantu memberi respons yang adil.", "Communication", "Reflection"],
    ["Deadline tim terancam akibat konflik prioritas.", "Sepakati prioritas dan penanggung jawab", "Tambahkan tugas ke semua orang", "Sembunyikan keterlambatan", "Batalkan semua pekerjaan", "Prioritas bersama memperjelas langkah berikutnya.", "Leadership", "Decision Quality"],
    ["Kritik terhadap ide terasa personal.", "Arahkan diskusi pada dampak dan bukti", "Balas dengan kritik pribadi", "Hapus ide tanpa diskusi", "Minta semua diam", "Fokus pada bukti mengurangi ketegangan.", "Critical Thinking", "Communication"],
    ["Kesepakatan rapat sering dilanggar.", "Dokumentasikan komitmen dan jadwal pemeriksaan", "Buat janji lisan saja", "Hukum seluruh tim", "Abaikan pola tersebut", "Catatan dan tindak lanjut memperjelas tanggung jawab.", "Decision Quality", "Leadership"],
    ["Anggota pendiam belum menyampaikan pendapat.", "Tawarkan kesempatan berbicara atau menulis", "Paksa menjawab segera", "Anggap ia setuju", "Jangan libatkan lagi", "Pilihan cara berpartisipasi membantu inklusi.", "Collaboration", "Communication"],
    ["Dua tim memperebutkan sumber daya yang sama.", "Bandingkan kebutuhan dan negosiasikan alokasi", "Beri semuanya pada tim pertama", "Sembunyikan batas sumber daya", "Tolak kedua tim", "Kebutuhan dan dampak menjadi dasar negosiasi.", "Problem Solving", "Collaboration"],
    ["Rekan meminta umpan balik atas perilakunya.", "Berikan contoh spesifik dan dampaknya", "Gunakan label kepribadian", "Beri pujian palsu", "Bicarakan di belakangnya", "Contoh spesifik memberi ruang perbaikan.", "Communication", "Reflection"],
    ["Konflik mereda setelah mediasi.", "Jadwalkan tindak lanjut dan cek kesepakatan", "Anggap masalah selesai selamanya", "Batalkan semua komunikasi", "Umumkan siapa yang kalah", "Tindak lanjut membantu menjaga hasil mediasi.", "Reflection", "Collaboration"],
  ],
  "job-interview": [
    ["Pewawancara meminta contoh kerja tim. Jawaban terbaik?", "Ceritakan situasi, tindakan, dan hasil konkret", "Sebut semua sifat positif", "Alihkan ke hobi", "Jawab tanpa contoh", "Contoh konkret memperjelas kontribusimu.", "Communication", "Collaboration"],
    ["Kamu belum pernah memakai alat yang disebut recruiter.", "Jelaskan pengalaman terkait dan rencana belajar", "Mengaku ahli", "Mengkritik alat tersebut", "Diam tanpa penjelasan", "Kejujuran dan rencana belajar menunjukkan kesiapan.", "Adaptability", "Reflection"],
    ["Pertanyaan wawancara kurang jelas.", "Minta klarifikasi secara sopan", "Tebak dan jawab panjang", "Ubah topik", "Salahkan pewawancara", "Klarifikasi membantu jawaban tetap relevan.", "Communication", "Critical Thinking"],
    ["Recruiter menanyakan kegagalan proyek.", "Jelaskan tanggung jawab dan pelajaran", "Salahkan rekan", "Klaim tidak pernah gagal", "Sembunyikan hasil", "Refleksi menunjukkan kemampuan berkembang.", "Reflection", "Leadership"],
    ["Kamu diminta menjelaskan kekuatan utama.", "Hubungkan kekuatan dengan kebutuhan posisi", "Sebut daftar tanpa contoh", "Bandingkan diri dengan kandidat lain", "Hindari pertanyaan", "Kaitan dengan posisi menunjukkan relevansi.", "Critical Thinking", "Communication"],
    ["Jawabanmu terlalu panjang.", "Ringkas pada tindakan dan hasil utama", "Tambahkan detail tak terkait", "Berhenti tanpa kesimpulan", "Baca seluruh CV", "Struktur membantu pendengar mengikuti jawaban.", "Communication", "Decision Quality"],
    ["Di akhir wawancara kamu boleh bertanya.", "Tanyakan ukuran keberhasilan dalam peran", "Tanyakan informasi yang sudah dijelaskan", "Tuntut keputusan segera", "Jangan siapkan pertanyaan", "Pertanyaan tentang keberhasilan menunjukkan persiapan.", "Critical Thinking", "Creativity"],
    ["Recruiter bertanya tentang konflik dengan rekan.", "Jelaskan cara mendengar dan mencapai kesepakatan", "Ceritakan kesalahan rekan saja", "Klaim selalu menang", "Hindari contoh", "Proses penyelesaian menunjukkan keterampilan komunikasi.", "Collaboration", "Communication"],
    ["Kamu menerima pertanyaan tentang motivasi.", "Hubungkan tujuanmu dengan pekerjaan dan organisasi", "Berikan jawaban umum saja", "Hanya sebut gaji", "Jawab tentang pesaing", "Motivasi yang relevan menunjukkan pemahaman peran.", "Reflection", "Decision Quality"],
    ["Setelah wawancara selesai, apa yang berguna?", "Kirim ucapan terima kasih singkat dan relevan", "Kirim pesan berulang", "Tuntut hasil hari itu", "Kirim dokumen tanpa diminta", "Pesan singkat menjaga komunikasi profesional.", "Communication", "Reflection"],
  ],
  "business-startup": [
    ["Produk baru belum punya pelanggan. Langkah pertama?", "Wawancarai calon pengguna tentang masalahnya", "Bangun semua fitur", "Belanjakan seluruh dana iklan", "Tetapkan harga tanpa riset", "Validasi masalah mengurangi asumsi.", "Critical Thinking", "Problem Solving"],
    ["Dana hanya cukup untuk tiga bulan.", "Hitung arus kas dan prioritaskan eksperimen penting", "Abaikan biaya tetap", "Tambah semua perekrutan", "Tunda perencanaan", "Arus kas membantu menentukan prioritas.", "Decision Quality", "Leadership"],
    ["Pengguna mencoba produk tetapi jarang kembali.", "Pelajari alasan pengguna berhenti", "Tambah iklan saja", "Ubah logo saja", "Abaikan retensi", "Retensi memberi petunjuk tentang nilai produk.", "Problem Solving", "Critical Thinking"],
    ["Investor meminta proyeksi pertumbuhan.", "Gunakan asumsi dan data yang dijelaskan", "Buat angka tanpa dasar", "Sembunyikan ketidakpastian", "Janji pertumbuhan pasti", "Asumsi transparan membuat proyeksi dapat dinilai.", "Communication", "Decision Quality"],
    ["Dua ide harga sama-sama menarik.", "Uji dengan kelompok pengguna yang sesuai", "Pilih berdasarkan firasat saja", "Ubah harga setiap jam", "Gratis selamanya tanpa hitung biaya", "Eksperimen membantu membandingkan respons.", "Creativity", "Critical Thinking"],
    ["Fitur populer mahal dibuat.", "Bandingkan dampak dan biaya dengan alternatif sederhana", "Bangun tanpa estimasi", "Tolak semua masukan", "Hapus produk inti", "Prioritas perlu mempertimbangkan manfaat dan biaya.", "Decision Quality", "Problem Solving"],
    ["Pendiri berbeda visi tentang pasar.", "Bandingkan bukti dan sepakati kriteria keputusan", "Biarkan konflik membesar", "Pilih yang bicara paling keras", "Sembunyikan data pasar", "Kriteria bersama membantu keputusan objektif.", "Collaboration", "Leadership"],
    ["Kompetitor meluncurkan fitur serupa.", "Tinjau nilai unik bagi pengguna", "Salin semua fitur segera", "Turunkan harga tanpa hitung", "Hentikan usaha", "Nilai pengguna menjadi dasar diferensiasi.", "Creativity", "Adaptability"],
    ["Eksperimen pemasaran gagal.", "Catat hasil dan uji hipotesis berikutnya", "Sembunyikan hasil", "Ulangi tanpa perubahan", "Tambah anggaran otomatis", "Hasil eksperimen membantu pembelajaran.", "Reflection", "Adaptability"],
    ["Pertumbuhan cepat mengganggu layanan.", "Perbaiki kapasitas dan pantau pengalaman pengguna", "Terus tambah promosi", "Abaikan keluhan", "Hapus pemantauan", "Kualitas layanan mendukung pertumbuhan berkelanjutan.", "Leadership", "Decision Quality"],
  ],
  "crisis-management": [
    ["Terjadi gangguan layanan kampus. Langkah pertama tim?", "Petakan dampak dan tunjuk koordinator", "Sebarkan dugaan penyebab", "Tunggu tanpa penanggung jawab", "Janji pulih segera", "Pemetaan dampak membantu koordinasi.", "Leadership", "Problem Solving"],
    ["Informasi gangguan belum lengkap.", "Bagikan fakta terverifikasi dan waktu pembaruan", "Tebak penyebab", "Diam tanpa batas", "Sebar semua rumor", "Pembaruan faktual menjaga kepercayaan.", "Communication", "Decision Quality"],
    ["Banyak pengguna terdampak dengan kebutuhan berbeda.", "Prioritaskan dampak paling kritis", "Tangani acak", "Pilih keluhan paling keras", "Abaikan semua laporan", "Dampak membantu menentukan prioritas.", "Decision Quality", "Critical Thinking"],
    ["Dua anggota mengerjakan hal yang sama.", "Perjelas pembagian tugas dan status", "Biarkan duplikasi", "Tambahkan tugas baru tanpa koordinasi", "Hentikan semua pekerjaan", "Pembagian peran mengurangi pemborosan waktu.", "Collaboration", "Leadership"],
    ["Pemulihan membutuhkan waktu lebih lama.", "Perbarui estimasi dan tawarkan alternatif", "Pertahankan janji lama", "Sembunyikan keterlambatan", "Hentikan komunikasi", "Ekspektasi realistis membantu pengguna.", "Adaptability", "Communication"],
    ["Tim menerima laporan yang bertentangan.", "Verifikasi sumber dan catat bukti", "Pilih rumor terbaru", "Ambil keputusan tanpa data", "Hapus laporan", "Verifikasi membantu menghindari kesimpulan keliru.", "Critical Thinking", "Problem Solving"],
    ["Sumber daya pemulihan terbatas.", "Pilih tindakan berdasarkan dampak dan kelayakan", "Bagi tanpa mempertimbangkan kebutuhan", "Pilih tindakan termahal", "Tunda semua tindakan", "Dampak dan kelayakan membantu alokasi.", "Problem Solving", "Decision Quality"],
    ["Seorang anggota kelelahan saat respons berlangsung.", "Atur pergantian dan serah terima", "Paksa terus bekerja", "Abaikan kondisinya", "Hapus catatan tugas", "Pergantian menjaga kesinambungan pekerjaan.", "Leadership", "Collaboration"],
    ["Layanan mulai pulih.", "Pantau kestabilan sebelum menutup insiden", "Nyatakan selesai tanpa pemeriksaan", "Hentikan pemantauan", "Abaikan laporan baru", "Pemantauan memastikan pemulihan bertahan.", "Adaptability", "Critical Thinking"],
    ["Setelah gangguan selesai, apa langkah penting?", "Tinjau kronologi dan tindakan perbaikan", "Cari kambing hitam", "Hapus catatan kejadian", "Hindari refleksi", "Tinjauan membantu mencegah pengulangan.", "Reflection", "Leadership"],
  ],
  "career-journey": [
    ["Kamu memilih jalur karier. Mulai dari mana?", "Petakan minat, nilai, dan keterampilan", "Ikuti pilihan teman saja", "Pilih berdasarkan nama jabatan", "Abaikan tujuan pribadi", "Pemetaan diri membantu memilih jalur yang sesuai.", "Reflection", "Decision Quality"],
    ["Lowongan meminta keterampilan baru.", "Buat rencana latihan dan proyek kecil", "Klaim sudah menguasai", "Abaikan persyaratan", "Tunggu tanpa belajar", "Latihan menghasilkan bukti kemampuan.", "Adaptability", "Problem Solving"],
    ["Kamu ingin membangun portofolio.", "Pilih karya relevan dan jelaskan dampaknya", "Unggah semua file tanpa konteks", "Gunakan karya orang lain", "Sembunyikan proses", "Karya relevan menunjukkan kemampuan nyata.", "Creativity", "Communication"],
    ["Mentor memberi masukan kritis.", "Minta contoh dan susun langkah perbaikan", "Tolak semua masukan", "Berhenti berlatih", "Balas secara defensif", "Masukan spesifik membantu perkembangan.", "Reflection", "Adaptability"],
    ["Dua tawaran magang berbeda fokus.", "Bandingkan pembelajaran, dukungan, dan tujuan", "Pilih berdasarkan gengsi saja", "Abaikan deskripsi pekerjaan", "Pilih tanpa membaca", "Kriteria pribadi membantu keputusan yang sesuai.", "Decision Quality", "Critical Thinking"],
    ["Kamu bertemu profesional di acara karier.", "Perkenalkan diri dan tanyakan pengalaman relevan", "Langsung meminta pekerjaan", "Dominasi percakapan", "Kirim pesan massal", "Percakapan relevan membangun hubungan.", "Communication", "Collaboration"],
    ["Tugas tim membagi peran secara tidak merata.", "Diskusikan kapasitas dan pembagian yang adil", "Ambil semua tugas", "Biarkan tanpa diskusi", "Keluar dari tim", "Pembagian jelas mendukung kolaborasi.", "Collaboration", "Leadership"],
    ["Tujuan belajar terasa terlalu besar.", "Pecah menjadi target kecil terukur", "Tambahkan target tanpa rencana", "Abaikan kemajuan", "Hentikan semua latihan", "Target kecil memudahkan pemantauan.", "Problem Solving", "Decision Quality"],
    ["Kamu gagal dalam seleksi magang.", "Evaluasi umpan balik dan perbaiki persiapan", "Anggap kemampuan tidak bisa berubah", "Salahkan semua pihak", "Hindari semua kesempatan", "Refleksi membantu mempersiapkan peluang berikutnya.", "Reflection", "Adaptability"],
    ["Setelah proyek selesai, apa yang dicatat?", "Hasil, kontribusi, dan pelajaran utama", "Judul proyek saja", "Nama semua rekan saja", "Hanya jumlah rapat", "Catatan hasil berguna untuk refleksi dan wawancara.", "Reflection", "Communication"],
  ],
};

function buildQuestion(entry: Entry, index: number, idPrefix = "q"): QuizQuestion {
  const [prompt, answer, b, c, d, explanation, primary, secondary] = entry;
  // Base score profiles for best / alt1 (partial/impulsive) / alt2 (passive/weak) / alt3 (counterproductive)
  const rawImpacts: Partial<Record<EvaluationDimension, number>>[] = [
    secondary ? { [primary]: 94, [secondary]: 86 } : { [primary]: 94 },
    secondary ? { [primary]: 46, [secondary]: 34 } : { [primary]: 44 },
    secondary ? { [primary]: 32, [secondary]: 40 } : { [primary]: 30 },
    secondary ? { [primary]: 22, [secondary]: 20 } : { [primary]: 20 },
  ];

  const options = [answer, b, c, d];
  const shift = index % 4;
  const rotatedOptions = [...options.slice(shift), ...options.slice(0, shift)];
  const rotatedImpacts = [...rawImpacts.slice(shift), ...rawImpacts.slice(0, shift)];

  const competencyWeights: Partial<Record<EvaluationDimension, number>> = secondary
    ? { [primary]: 0.7, [secondary]: 0.3 }
    : { [primary]: 1 };

  return {
    id: `${idPrefix}_${index + 1}`,
    prompt,
    options: rotatedOptions,
    correctIndex: (4 - shift) % 4,
    explanation,
    seconds: 25,
    competency: primary,
    competencyWeights,
    optionImpacts: rotatedImpacts,
  };
}

export function quizBank(slug: string): QuizQuestion[] {
  return (banks[slug] ?? []).map((entry, index) => buildQuestion(entry, index));
}

/**
 * Curated 10-question multi-competency bank for the standalone Quiz Battle Arena
 * (ensures every core soft skill is tested independently without duplicating scenario games).
 */
export function arenaQuizBank(): QuizQuestion[] {
  const picks: Entry[] = [
    banks["sustainable-campus"][0], // Problem Solving
    banks["workplace-conflict"][0], // Communication
    banks["crisis-management"][0],  // Leadership
    banks["business-startup"][0],   // Critical Thinking
    banks["sustainable-campus"][3], // Creativity
    banks["workplace-conflict"][6], // Collaboration
    banks["crisis-management"][4],  // Adaptability
    banks["business-startup"][5],   // Decision Quality
    banks["job-interview"][3],      // Reflection
    banks["career-journey"][6],     // Collaboration / Leadership
  ].filter(Boolean);
  return picks.map((entry, index) => buildQuestion(entry, index, "arena"));
}
