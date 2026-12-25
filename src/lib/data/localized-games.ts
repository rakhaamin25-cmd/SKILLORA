import type { GameItem } from "../types";

type ChoiceText = [string, string];
type StageText = [string, string, ChoiceText[]];
const scenarios: Record<string, StageText[]> = {
  "sustainable-campus": [
    ["Strategi peluncuran", "Pedagang kantin menilai wadah pakai ulang terlalu mahal. Mahasiswa meminta larangan plastik mulai Senin.", [
      ["Larangan plastik langsung di seluruh kampus", "Dampak lingkungan membaik, tetapi pedagang kewalahan dan antrean memanjang."],
      ["Uji coba wadah dengan sistem deposit selama 30 hari", "Pedagang ikut merancang proses. Biaya awal naik, tetapi kepercayaan tumbuh."],
      ["Adakan festival membawa wadah sendiri", "Antusiasme meningkat, tetapi kebiasaan melemah tanpa fasilitas pendukung."],
    ]],
    ["Menghadapi penolakan", "Dua kios populer mengancam pindah dan mahasiswa mengkritik keputusan yang dibuat tanpa dialog.", [
      ["Buka forum dan bantuan kecil bagi pedagang", "Pedagang bersedia bertahan dan relawan membantu fasilitas pencucian."],
      ["Tambah denda bagi kios yang melanggar", "Kepatuhan terlihat meningkat, tetapi kepercayaan dan semangat menurun."],
    ]],
    ["Memperluas fasilitas", "Uji coba menunjukkan hasil baik. Direktur fasilitas menawarkan satu proyek pendanaan besar.", [
      ["Pasang pusat pemilahan dan papan data sampah", "Kesalahan pemilahan menurun dan fakultas dapat memantau hasil."],
      ["Pasang air isi ulang dan pengisi daya tenaga surya", "Fasilitas menarik minat mahasiswa dan mengurangi pembelian air kemasan."],
    ]],
    ["Menjaga program berlanjut", "Tim tugas akan lulus semester depan. Bagaimana program tetap berjalan?", [
      ["Bentuk dewan mahasiswa dan staf dengan indikator publik", "Pendanaan jangka panjang disetujui dan tanggung jawab lebih jelas."],
      ["Serahkan panduan kepada organisasi mahasiswa", "Biaya rendah, tetapi dukungan fakultas perlu dipantau."],
    ]],
  ],
  "workplace-conflict": [
    ["Respons pertama", "Hana dari pemasaran dan Dimas dari teknik saling menyalahkan secara terbuka menjelang peluncuran.", [
      ["Bicarakan kekhawatiran masing-masing secara pribadi", "Keduanya menjelaskan kebutuhan utama dan emosi mereda."],
      ["Langsung debatkan masalah di rapat besar", "Anggota junior tidak nyaman dan posisi kedua pihak mengeras."],
      ["Ambil alih seluruh rencana peluncuran", "Keputusan cepat, tetapi tim berhenti menyampaikan risiko."],
    ]],
    ["Menyepakati cakupan", "Tiga fitur siap diluncurkan. Fitur keempat membutuhkan lima hari pengujian tambahan.", [
      ["Luncurkan tiga fitur dan demo fitur keempat sebagai beta", "Tim mendapat cerita peluncuran yang realistis tanpa mengorbankan kualitas."],
      ["Paksa lembur agar empat fitur selesai", "Kelelahan meningkat dan masalah setelah peluncuran mengganggu acara."],
    ]],
    ["Mencegah konflik berulang", "Peluncuran berhasil. Tim perlu menyepakati cara kerja untuk kuartal berikutnya.", [
      ["Buat daftar kesiapan bersama dan rapat dua mingguan", "Ekspektasi lebih jelas dan kerja sama membaik."],
      ["Kirim ucapan terima kasih lalu lanjutkan proyek", "Ketegangan mereda sementara, tetapi penyebab konflik tetap ada."],
    ]],
  ],
  "business-startup": [
    ["Mengalokasikan dana", "Dana bulan ini hanya cukup untuk satu investasi besar. Banyak pengguna berhenti setelah mencoba produk.", [
      ["Wawancarai pengguna yang berhenti dan perbaiki orientasi", "Retensi membaik dan rekomendasi pengguna mulai tumbuh."],
      ["Belanjakan dana untuk iklan kreator", "Pendaftaran naik sementara, tetapi pengguna tetap pergi dan dana berkurang."],
      ["Cari tiga kontrak uji coba berbayar", "Pendapatan membantu, tetapi pekerjaan khusus memperlambat pengembangan produk."],
    ]],
    ["Membedakan produk", "Pesaing menawarkan versi dasar gratis. Pendiri lain meminta arah strategi baru.", [
      ["Fokus pada hasil terukur dan pendampingan fasilitator", "Kampus melihat manfaat dan memperpanjang kerja sama."],
      ["Samakan harga menjadi gratis secepatnya", "Minat bertahan sementara, tetapi biaya per pelanggan membebani usaha."],
    ]],
  ],
  "crisis-management": [
    ["15 menit pertama", "Layanan ujian kampus terganggu. Penyebab belum dipastikan dan mahasiswa menunggu kabar.", [
      ["Kirim pembaruan faktual dan jeda waktu ujian", "Kecemasan menurun dan tim mendapat ruang untuk memulihkan layanan."],
      ["Tunggu sampai perbaikan permanen selesai sebelum memberi kabar", "Rumor menyebar dan beban pusat bantuan meningkat."],
    ]],
    ["Pemulihan dan pembelajaran", "Layanan dapat dibuka bertahap. Tentukan cara memulihkan layanan dan menjaga keadilan ujian.", [
      ["Pulihkan bertahap, beri waktu ujian pengganti, dan tinjau kejadian", "Kepercayaan pulih dan tim menemukan langkah pencegahan."],
      ["Buka semua akses sekaligus", "Beban layanan meningkat lagi dan pemulihan tertunda."],
    ]],
  ],
};

const descriptions: Record<string, [string, string]> = {
  "sustainable-campus": ["Kelola kampanye kampus berkelanjutan sambil menyeimbangkan anggaran, kepercayaan, dan dampak lingkungan.", "Pimpin tim kampus menghadapi keputusan tentang sampah, energi, dan dukungan pemangku kepentingan."],
  "workplace-conflict": ["Bantu dua tim menyelesaikan konflik dan menyepakati peluncuran yang realistis.", "Sebagai pemimpin proyek, dengarkan kedua pihak dan jelaskan pilihanmu."],
  "job-interview": ["Latih wawancara kerja dengan perekrut virtual dan pelajari cara menyusun jawaban konkret.", "Jawab dengan contoh pengalaman nyata dari proyek, organisasi, atau magang."],
  "business-startup": ["Bangun usaha digital dengan dana terbatas sambil menguji keputusan pasar.", "Pilih prioritas produk, harga, dan pertumbuhan bersama tim pendiri."],
  "crisis-management": ["Koordinasikan respons tim saat layanan kampus terganggu.", "Tentukan prioritas, komunikasikan perkembangan, dan rencanakan pemulihan."],
  "career-journey": ["Jelajahi jalur karier melalui papan digital dan tantangan keputusan.", "Lempar dadu, ambil kartu tantangan, dan kumpulkan poin bersama tim."],
};

const events: Record<string, [string, string]> = {
  evt_vendor_strike: ["Pasokan wadah terlambat", "Pengiriman wadah ramah lingkungan tertunda dua minggu. Pedagang khawatir kehilangan pendapatan makan siang."],
  evt_viral_reel: ["Video mahasiswa menjadi viral", "Video tempat sampah daur ulang yang tercampur menyebar. Warga kampus meminta penjelasan."],
  evt_exec_cc: ["Email konflik diteruskan ke pimpinan", "Pimpinan menerima email tentang masalah kualitas yang belum selesai dan meminta pembaruan sebelum pukul 16.00."],
  evt_copycat: ["Pesaing menawarkan produk gratis", "Pesaing meluncurkan fitur serupa secara gratis menjelang hari demo."],
  evt_rumor: ["Tangkapan layar palsu menyebar", "Rumor bahwa semua peserta gagal ujian tersebar di grup kampus."],
};

const boardCards: Record<string, [string, string, [string, string][]]> = {
  card_sc_1: ["Penghargaan dalam rapat", "Rekan senior mempresentasikan analisismu tanpa menyebut kontribusimu. Bagaimana kamu merespons?", [
    ["Bicarakan kontribusimu secara tenang setelah rapat", "Sikap profesional membangun rasa hormat."],
    ["Tegur dengan keras di depan pimpinan", "Orang lebih mengingat kemarahanmu."],
    ["Diam dan memendam kekesalan", "Pola yang sama terulang pada proyek berikutnya."],
  ]],
  card_tm_1: ["Dua anggota tim belum merespons", "Dua hari sebelum presentasi, dua anggota belum mengirim slide. Apa langkah timmu?", [
    ["Tanyakan kendala, sederhanakan cakupan, dan kerjakan bersama", "Tim memahami kendala dan menyelesaikan presentasi bersama."],
    ["Kerjakan semua slide mereka diam-diam semalaman", "Slide selesai, tetapi kamu kelelahan dan masalah utama belum teratasi."],
  ]],
  card_cd_1: ["Dua tawaran kerja", "Tawaran A membayar 20% lebih tinggi dengan tugas rutin. Tawaran B menawarkan mentor dan proyek pengembangan.", [
    ["Pertimbangkan pertumbuhan dua tahun dan negosiasikan gaji yang layak", "Kebutuhan jangka pendek selaras dengan pengembangan keterampilan."],
    ["Pilih A hanya berdasarkan gaji tanpa memeriksa budaya kerja", "Gaji terasa memuaskan, tetapi pembelajaran melambat."],
  ]],
  card_se_1: ["Cakupan proyek berlipat", "Otomasi AI mengubah alur kerja tim dalam semalam. Bagaimana kamu beradaptasi?", [
    ["Uji alat baru, dokumentasikan hasil, dan bagikan pelajaran", "Tim memperoleh cara kerja yang lebih efektif."],
    ["Abaikan alur baru dan kerjakan semuanya secara manual", "Penyelesaian pekerjaan tertinggal."],
  ]],
  card_sc_2: ["Kritik yang membangun", "Manajer mengatakan laporanmu terlalu rinci dan belum menjelaskan keputusan yang diperlukan.", [
    ["Minta contoh konkret dan awali revisi dengan ringkasan", "Laporan berikutnya lebih mudah dipahami."],
    ["Pertahankan setiap slide karena risetnya sulit", "Pesan utama tetap sulit ditemukan."],
  ]],
  card_cd_2: ["Undangan memimpin proyek", "Kamu diminta ikut memimpin proyek inovasi lintas departemen di luar zona nyamanmu.", [
    ["Terima dengan batas yang jelas dan sepakati perubahan prioritas", "Kamu berkembang sambil menjaga kualitas pekerjaan."],
    ["Terima semuanya dan diam-diam turunkan kualitas pekerjaan lain", "Komitmen berlebih mengurangi keandalanmu."],
  ]],
};

const spaceLabels: Record<string, string> = {
  Start: "Mulai", "Skill Lab": "Latihan Keterampilan", "Team Huddle": "Diskusi Tim",
  "Career Fork": "Pilihan Karier", "Plot Twist": "Kejutan", "Team Sprint": "Kolaborasi Tim",
  "Team Pitch": "Presentasi Tim", "Team Retro": "Refleksi Tim", "Finish!": "Selesai!",
};

const learningCopy: Record<string, string[]> = {
  "sustainable-campus": ["Menimbang kebutuhan warga kampus dan pedagang.", "Menjelaskan alokasi anggaran dengan bukti.", "Menilai dampak lingkungan dari keputusan."],
  "workplace-conflict": ["Mendengarkan kebutuhan kedua tim.", "Menyepakati prioritas dan tenggat yang realistis.", "Membangun kebiasaan komunikasi yang sehat."],
  "job-interview": ["Menyusun jawaban dengan situasi, tindakan, dan hasil.", "Menunjukkan kesadaran diri saat membahas tantangan.", "Mengajukan pertanyaan yang relevan dengan posisi."],
  "business-startup": ["Membedakan pendaftaran dari retensi pelanggan.", "Mengalokasikan dana usaha secara terukur.", "Menyelaraskan tujuan pendiri usaha."],
  "crisis-management": ["Membagi peran dengan jelas saat layanan terganggu.", "Menyampaikan pembaruan yang jujur dan tepat waktu.", "Memulihkan layanan dan meninjau penyebab gangguan."],
  "career-journey": ["Menanggapi pilihan awal karier dengan matang.", "Menimbang gaji, pertumbuhan, dan nilai pribadi.", "Berkolaborasi dalam tantangan tim."],
};

export function localizeDemoGame(game: GameItem): GameItem {
  const copy = descriptions[game.slug];
  if (!copy) return game;
  const localized = { ...game, subtitle: copy[0], description: copy[1],
    learningObjectives: learningCopy[game.slug] ?? game.learningObjectives,
    instructions: ["Baca situasi dan tujuan permainan.", "Ambil keputusan dan perhatikan dampaknya.", "Tinjau hasil dan umpan balik untuk melanjutkan latihan."] };
  const text = scenarios[game.slug];
  if (game.scenario && text) {
    localized.scenario = { ...game.scenario, introBrief: copy[1], roleTitle: "Pemimpin Tim",
      resourceLabels: { budget: "Anggaran", morale: "Semangat", trust: "Kepercayaan", sustainability: "Dampak", time: "Waktu" },
      stages: game.scenario.stages.map((stage, index) => {
        const translated = text[index];
        if (!translated) return stage;
        return { ...stage, title: translated[0], situation: translated[1], stakeholderNote: undefined,
          choices: stage.choices.map((choice, i) => {
            const pair = translated[2][i];
            return pair ? { ...choice, label: pair[0], description: pair[0], consequenceText: pair[1],
              reasoningPrompt: "Jelaskan pertimbangan, dampak, dan risiko pilihanmu." } : choice;
          }) };
      }),
      randomEvents: game.scenario.randomEvents.map((event) => ({ ...event,
        title: events[event.id]?.[0] ?? event.title, description: events[event.id]?.[1] ?? event.description,
        impactLabel: Object.entries(event.resourceDelta).map(([key, value]) => {
          const labels: Record<string, string> = { budget: "Anggaran", morale: "Semangat", trust: "Kepercayaan", sustainability: "Dampak", time: "Waktu" };
          return `${labels[key] ?? key} ${Number(value) > 0 ? "+" : ""}${value}`;
        }).join(", ") })),
    };
  }
  if (game.boardGame) localized.boardGame = {
    ...game.boardGame,
    winCondition: "Capai akhir papan dengan skor kompetensi tertinggi.",
    spaces: game.boardGame.spaces.map((space) => ({
      ...space, label: spaceLabels[space.label] ?? space.label,
      description: spaceLabels[space.label] ?? space.description,
    })),
    cards: game.boardGame.cards.map((card) => {
      const copy = boardCards[card.id];
      return copy ? { ...card, title: copy[0], prompt: copy[1],
        options: card.options.map((option, index) => ({ ...option,
          label: copy[2][index]?.[0] ?? option.label, outcome: copy[2][index]?.[1] ?? option.outcome })) } : card;
    }),
  };
  if (game.roleplay) localized.roleplay = {
    ...game.roleplay, role: "Mitra Rekrutmen Senior", contextBrief: copy[1],
    personality: "Ramah dan teliti, menghargai contoh nyata serta jawaban yang jelas.",
    suggestedRoles: ["Magang Desainer Produk", "Insinyur Perangkat Lunak Junior", "Management Trainee", "Spesialis Pemasaran Digital", "Analis Data Junior"],
    openingMessage: "Halo, saya Maya dari tim rekrutmen. Silakan perkenalkan diri dan ceritakan apa yang menarik bagimu dari posisi ini.",
    closingPrompt: "Sebelum selesai, adakah pertanyaan tentang tim atau ukuran keberhasilan dalam 90 hari pertama?",
    objectives: ["Hubungkan pengalaman dengan posisi.", "Tunjukkan cara menyelesaikan masalah bersama tim.", "Berkomunikasi dengan jujur dan jelas."],
    difficultyPrompts: { beginner: "Berikan pertanyaan lanjutan yang mendukung.", intermediate: "Tanyakan kontribusi pribadi dan tim.", advanced: "Gali dampak terukur dan pilihan yang dipertimbangkan." },
    fallbackQuestions: [
      { triggerKeywords: ["tim", "proyek", "kolaborasi", "kelompok"], reply: "Ceritakan satu perbedaan pendapat dalam tim. Apa tindakanmu sendiri?", coachingTip: "Jelaskan kontribusimu secara spesifik.", dimensionBoost: "Communication" },
      { triggerKeywords: ["gagal", "sulit", "konflik", "tenggat"], reply: "Apa hasil tindakanmu dan kebiasaan apa yang berubah setelah itu?", coachingTip: "Hubungkan tantangan dengan hasil dan pelajaran.", dimensionBoost: "Reflection" },
      { triggerKeywords: ["data", "pengguna", "hasil", "riset"], reply: "Bagaimana kamu mengukur keberhasilan keputusan tersebut?", coachingTip: "Sebutkan bukti atau indikator yang relevan.", dimensionBoost: "Decision Quality" },
      { triggerKeywords: ["belajar", "karier", "minat", "posisi"], reply: "Ceritakan keterampilan baru yang kamu pelajari dan hasil penggunaannya.", coachingTip: "Gunakan contoh konkret.", dimensionBoost: "Critical Thinking" },
    ],
  };
  return localized;
}
