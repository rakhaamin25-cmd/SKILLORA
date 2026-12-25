"use client";

import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  BarChart3,
  Compass,
  Gamepad2,
  Layers,
  MessageSquare,
  Users,
} from "lucide-react";

const FEATURES = [
  {
    icon: Gamepad2,
    tag: "01",
    title: "Quiz Battle",
    text: "Jawab dilema bertimer dengan bonus kecepatan & streak yang membedakan konsistensi tiap pemain.",
    tone: "bg-[#EFEAF9] text-[#7E6AE0]",
  },
  {
    icon: Layers,
    tag: "02",
    title: "Simulasi Skenario",
    text: "Ambil keputusan bercabang dalam situasi nyata dan jelaskan alasan tertulis berbasis rubrik.",
    tone: "bg-[#E8F7F2] text-[#2FA884]",
  },
  {
    icon: MessageSquare,
    tag: "03",
    title: "Roleplay Interaktif",
    text: "Latih komunikasi profesional melalui percakapan dinamis bersama karakter virtual.",
    tone: "bg-[#FDECF3] text-[#EC89B0]",
  },
  {
    icon: Compass,
    tag: "04",
    title: "Board Game Digital",
    text: "Lempar dadu virtual, buka kartu skenario, tantangan, & surprise dengan sinkronisasi tim.",
    tone: "bg-[#FFF6E6] text-[#E5A13B]",
  },
  {
    icon: Users,
    tag: "05",
    title: "Ruang Multiplayer",
    text: "Buat ruang dengan kode sesi, kelola peran kelompok, dan pantau aktivitas secara real-time.",
    tone: "bg-[#EFEAF9] text-[#6A54D1]",
  },
  {
    icon: BarChart3,
    tag: "06",
    title: "Profil Keterampilan",
    text: "Pantau grafik radar kompetensi, riwayat misi, XP, serta rekomendasi latihan berikutnya.",
    tone: "bg-[#E8F7F2] text-[#2FA884]",
  },
];

const WALL_LABELS = [
  ["Communication", "SCN-01"],
  ["Collaboration", "TIM GARUDA"],
  ["Leadership", "CHG-LEAD"],
  ["Problem Solving", "RUBRIK 100%"],
  ["Creativity", "IDE SOLUSI"],
  ["Surprise −50%", "SUR-01"],
  ["Critical Thinking", "ANALISIS"],
  ["Adaptability", "BONUS +15"],
  ["Decision Making", "BRANCHING"],
  ["Quiz Battle", "STREAK ×3"],
  ["Roleplay HR", "INTERVIEW"],
  ["Live Timer", "08:42"],
];

const WALL_GRADIENTS = [
  "from-[#EFEAF9] to-[#FFFFFF]",
  "from-[#FDECF3] to-[#FFFFFF]",
  "from-[#E8F7F2] to-[#FFFFFF]",
  "from-[#FFF6E6] to-[#FFFFFF]",
];

function WallColumn({
  colIndex,
  progress,
}: {
  colIndex: number;
  progress: MotionValue<number>;
}) {
  const isOdd = colIndex % 2 === 1;
  const y = useTransform(
    progress,
    [0, 1],
    isOdd ? [40, -140] : [-30, -85]
  );

  return (
    <motion.div style={{ y }} className="flex flex-col gap-4">
      {Array.from({ length: 6 }, (_, row) => {
        const item = WALL_LABELS[(colIndex * 3 + row * 2) % WALL_LABELS.length];
        const grad = WALL_GRADIENTS[(colIndex + row) % WALL_GRADIENTS.length];
        return (
          <div
            key={`${colIndex}-${row}`}
            className={`flex h-28 flex-col justify-between rounded-2xl border border-[#E2DAF4] bg-gradient-to-br ${grad} p-4 shadow-[0_10px_28px_-14px_rgba(90,66,152,0.18)]`}
          >
            <span className="text-[10px] font-extrabold tracking-widest text-[#7E6AE0]">
              {item[1]}
            </span>
            <div>
              <p className="font-heading text-sm font-extrabold text-[#2E1A4D]">
                {item[0]}
              </p>
              <div className="mt-2 h-1.5 w-3/4 overflow-hidden rounded-full bg-[#EFEAF9]">
                <div
                  className="skillora-bar-gradient h-full rounded-full"
                  style={{ width: `${55 + ((colIndex * 17 + row * 13) % 40)}%` }}
                />
              </div>
            </div>
          </div>
        );
      })}
    </motion.div>
  );
}

export function TiltWallScene() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    restDelta: 0.001,
  });

  // Inspired by Portfolio HTML #reel: wall tips upright from rotateX(48deg) -> rotateX(16deg)
  const rotateX = useTransform(smooth, [0, 0.72], [44, 14]);
  const rotateZ = useTransform(smooth, [0, 0.72], [-14, -4]);
  const wallY = useTransform(smooth, [0, 0.8], ["16%", "-8%"]);
  const scrimOpacity = useTransform(smooth, [0.18, 0.52], [0.42, 0.9]);
  const bloomOpacity = useTransform(smooth, [0.22, 0.5, 0.8], [0.18, 0.85, 0.25]);
  const headingY = useTransform(smooth, [0.16, 0.44], [36, 0]);
  const headingOpacity = useTransform(smooth, [0.12, 0.36], [0.25, 1]);

  return (
    <section
      id="fitur"
      ref={sectionRef}
      className={`relative bg-[#FFFFFF] ${reducedMotion ? "py-16" : "md:min-h-[175vh]"}`}
    >
      <div
        className={`${
          reducedMotion
            ? "relative"
            : "relative py-16 md:sticky md:top-0 md:flex md:min-h-screen md:items-center md:py-16"
        } overflow-hidden`}
      >
        {/* 3D Perspective Tilted Wall Background */}
        {!reducedMotion && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden items-center justify-center overflow-hidden md:flex"
            style={{ perspective: "1200px" }}
          >
            <motion.div
              style={{ rotateX, rotateZ, y: wallY }}
              className="grid w-[125vw] max-w-[1900px] grid-cols-5 gap-4 opacity-80"
            >
              {Array.from({ length: 5 }, (_, colIndex) => (
                <WallColumn key={colIndex} colIndex={colIndex} progress={smooth} />
              ))}
            </motion.div>
          </div>
        )}

        {/* Pastel readability scrim & center ambient bloom */}
        <motion.div
          aria-hidden="true"
          style={reducedMotion ? undefined : { opacity: scrimOpacity }}
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.96)_0%,rgba(243,239,250,0.88)_58%,rgba(243,239,250,0.68)_100%)]"
        />
        <motion.div
          aria-hidden="true"
          style={reducedMotion ? undefined : { opacity: bloomOpacity }}
          className="skillora-ambient-bloom pointer-events-none absolute left-1/2 top-1/2 h-[34rem] w-[46rem] -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl"
        />

        {/* Foreground Content */}
        <div className="relative z-10 mx-auto w-full max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
          <motion.div
            style={
              reducedMotion
                ? undefined
                : { y: headingY, opacity: headingOpacity }
            }
            className="max-w-2xl space-y-3"
          >
            <span className="skillora-eyebrow">Fitur Utama</span>
            <h2 className="font-heading text-3xl font-extrabold tracking-tight text-[#2E1A4D] sm:text-4xl lg:text-5xl">
              Belajar lewat{" "}
              <span className="skillora-hot-text">pengalaman nyata.</span>
            </h2>
            <p className="text-sm leading-relaxed text-[#5D5378] sm:text-base">
              Dirancang khusus untuk melatih keputusan, penalaran tertulis, dan kolaborasi
              tim dalam satu ekosistem digital yang seru dan terukur.
            </p>
          </motion.div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, tag, title, text, tone }, index) => (
              <motion.div
                key={title}
                initial={reducedMotion ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.5,
                  delay: reducedMotion ? 0 : index * 0.05,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={reducedMotion ? undefined : { y: -5 }}
                className="group"
              >
                <div className="skillora-glass skillora-sheen h-full rounded-2xl p-5 transition-all duration-300 hover:border-[#A799EB] hover:shadow-[0_18px_38px_-14px_rgba(90,66,152,0.22)]">
                  <div className="mb-4 flex items-center justify-between">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-105 ${tone}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-heading text-xs font-extrabold tracking-widest text-[#A799EB]">
                      {tag}
                    </span>
                  </div>
                  <h3 className="font-heading text-lg font-extrabold text-[#2E1A4D]">
                    {title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#5D5378]">
                    {text}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
