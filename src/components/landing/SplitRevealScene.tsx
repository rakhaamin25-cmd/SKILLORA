"use client";

import { useRef } from "react";
import Link from "next/link";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowRight, Compass, QrCode, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";

const STEPS = [
  {
    number: "01",
    title: "Buat Akun",
    description: "Daftar gratis dan pilih peran belajar: Siswa, Fasilitator, atau Institusi.",
  },
  {
    number: "02",
    title: "Pilih Permainan",
    description: "Jelajahi skenario, Quiz Battle, roleplay AI, atau Hybrid QR Board Game.",
  },
  {
    number: "03",
    title: "Main & Berlatih",
    description: "Ambil keputusan strategis sendiri atau berkolaborasi langsung bersama kelompok.",
  },
  {
    number: "04",
    title: "Lihat Perkembangan",
    description: "Tinjau grafik radar 5 soft skills, XP, evaluasi rubrik, dan rekomendasi latihan.",
  },
];

const RUBRIC_MINI = [
  { label: "Communication", pct: 86, color: "from-[#7E6AE0] to-[#A799EB]" },
  { label: "Collaboration", pct: 92, color: "from-[#2FA884] to-[#63CBB0]" },
  { label: "Leadership", pct: 78, color: "from-[#B984E3] to-[#EC89B0]" },
  { label: "Problem Solving", pct: 88, color: "from-[#8B7BEA] to-[#B984E3]" },
  { label: "Creativity", pct: 82, color: "from-[#E5A13B] to-[#F28AB2]" },
];

export function SplitRevealScene() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    restDelta: 0.001,
  });

  // Phase A: Split opposing words & flanking tilted preview cards
  const leftWordX = useTransform(smooth, [0, 0.45], ["0%", "-55%"]);
  const rightWordX = useTransform(smooth, [0, 0.45], ["0%", "55%"]);
  const splitOpacity = useTransform(smooth, [0, 0.12, 0.42, 0.56], [1, 1, 0.85, 0]);
  const sideAX = useTransform(smooth, [0, 0.46], ["0%", "-70%"]);
  const sideBX = useTransform(smooth, [0, 0.46], ["0%", "70%"]);

  // Phase B: Center clip-path window expands into full-bleed showcase
  const revealClip = useTransform(
    smooth,
    [0.18, 0.68],
    ["inset(18% 22% 18% 22% round 28px)", "inset(0% 0% 0% 0% round 32px)"]
  );
  const innerScale = useTransform(smooth, [0.18, 0.72], [1.08, 1]);
  const contentOpacity = useTransform(smooth, [0.42, 0.68], [0, 1]);
  const contentY = useTransform(smooth, [0.42, 0.68], [24, 0]);

  return (
    <section
      id="cara"
      ref={sectionRef}
      className={`relative bg-white ${reducedMotion ? "py-16" : "py-16 md:h-[220vh] md:py-0"}`}
    >
      <div
        className={`${
          reducedMotion
            ? "relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
            : "relative mx-auto max-w-7xl px-4 sm:px-6 md:sticky md:top-0 md:flex md:h-screen md:max-w-none md:items-center md:justify-center md:px-6 lg:px-8"
        } overflow-hidden`}
      >
        {/* Mobile & Reduced Motion Clean Flow */}
        <div className={`${reducedMotion ? "block" : "block md:hidden"} space-y-6`}>
          <div className="space-y-2">
            <span className="skillora-eyebrow">Cara Kerja</span>
            <h2 className="font-heading text-3xl font-extrabold tracking-tight text-[#2E1A4D]">
              Main. <span className="skillora-hot-text">Berkembang.</span>
            </h2>
            <p className="text-sm text-[#5D5378]">
              Empat langkah sederhana memulai simulasi pembelajaran interaktif di SKILLORA.
            </p>
          </div>

          <div className="skillora-gradient rounded-3xl p-6 text-white shadow-[0_24px_50px_-18px_rgba(126,106,224,0.42)]">
            <div className="grid gap-3 sm:grid-cols-2">
              {STEPS.map((step) => (
                <div
                  key={step.number}
                  className="rounded-2xl border border-white/25 bg-white/14 p-4 backdrop-blur-sm"
                >
                  <span className="font-heading text-2xl font-extrabold text-[#FFD166]">
                    {step.number}
                  </span>
                  <h3 className="mt-1 font-heading text-base font-bold">{step.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-white/88">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link href="/board-game/SKL-402">
                <Button className="bg-white text-[#321652] hover:bg-[#EFEAF9]">
                  <Compass className="h-4 w-4" /> Buka Virtual Board
                </Button>
              </Link>
              <Link href="/board/scan">
                <Button variant="outline" className="border-white/40 bg-white/15 text-white hover:bg-white/25">
                  <QrCode className="h-4 w-4" /> Scan Kartu QR
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Desktop Scroll-Choreographed Split Reveal Stage */}
        {!reducedMotion && (
          <div className="relative hidden h-[82vh] w-full max-w-7xl items-center justify-center md:flex">
            {/* Expanding Clip-Path Full-Bleed Showcase */}
            <motion.div
              style={{ clipPath: revealClip }}
              className="skillora-gradient relative z-10 flex h-full w-full items-center justify-center overflow-hidden p-8 lg:p-14 shadow-[0_30px_64px_-22px_rgba(126,106,224,0.48)]"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/20 blur-3xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-[#FFD166]/20 blur-3xl"
              />

              <motion.div
                style={{ scale: innerScale, opacity: contentOpacity, y: contentY }}
                className="relative z-10 w-full max-w-5xl space-y-8 text-white"
              >
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-white/80">
                      Cara Kerja · 4 Langkah Memulai
                    </p>
                    <h2 className="mt-2 font-heading text-4xl font-extrabold tracking-tight lg:text-5xl">
                      Dari permainan menuju kompetensi nyata.
                    </h2>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    <Link href="/board-game/SKL-402">
                      <Button className="bg-white text-[#321652] hover:bg-[#EFEAF9]">
                        <Compass className="h-4 w-4" /> Virtual Board
                      </Button>
                    </Link>
                    <Link href="/board/scan">
                      <Button
                        variant="outline"
                        className="border-white/45 bg-white/15 text-white hover:bg-white/25"
                      >
                        <QrCode className="h-4 w-4" /> Hybrid QR
                      </Button>
                    </Link>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                  {STEPS.map((step) => (
                    <div
                      key={step.number}
                      className="rounded-2xl border border-white/25 bg-white/14 p-5 backdrop-blur-md transition-transform duration-300 hover:-translate-y-1 hover:bg-white/20"
                    >
                      <span className="font-heading text-3xl font-extrabold text-[#FFD166]">
                        {step.number}
                      </span>
                      <h3 className="mt-2 font-heading text-lg font-bold">{step.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-white/88">
                        {step.description}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between border-t border-white/20 pt-5 text-sm">
                  <span className="font-medium text-white/85">
                    Siap mencoba sesi kelas atau latihan mandiri?
                  </span>
                  <Link
                    href="/register"
                    className="inline-flex items-center gap-1.5 font-bold text-white underline underline-offset-4 transition-opacity hover:opacity-85"
                  >
                    Daftar Sekarang <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </motion.div>
            </motion.div>

            {/* Phase A Flanking Tilted Preview Cards */}
            <motion.div
              aria-hidden="true"
              style={{ x: sideAX, opacity: splitOpacity }}
              className="pointer-events-none absolute left-2 top-1/2 z-20 hidden w-56 -translate-y-1/2 -rotate-7 rounded-2xl border border-[#E2DAF4] bg-white/95 p-4 shadow-[0_24px_48px_-16px_rgba(90,66,152,0.28)] xl:block"
            >
              <div className="flex items-center justify-between text-[10px] font-extrabold text-[#7E6AE0]">
                <span>SCN-01</span>
                <span className="rounded-full bg-[#E8F7F2] px-2 py-0.5 text-[#2FA884]">AKTIF</span>
              </div>
              <p className="mt-2 font-heading text-sm font-extrabold text-[#2E1A4D]">
                Hybrid QR Board
              </p>
              <p className="mt-1 text-xs text-[#6C5D85]">
                Sustainable Campus · Budget Rp500.000
              </p>
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-[#F5F2FB] p-2 text-[11px] font-bold text-[#321652]">
                <QrCode className="h-4 w-4 text-[#7E6AE0]" /> Scan &amp; Gabung Misi
              </div>
            </motion.div>

            <motion.div
              aria-hidden="true"
              style={{ x: sideBX, opacity: splitOpacity }}
              className="pointer-events-none absolute right-2 top-1/2 z-20 hidden w-60 -translate-y-1/2 rotate-7 rounded-2xl border border-[#E2DAF4] bg-white/95 p-4 shadow-[0_24px_48px_-16px_rgba(90,66,152,0.28)] xl:block"
            >
              <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#7E6AE0]">
                <TrendingUp className="h-3.5 w-3.5" /> Rubrik Multi-Dimensi
              </div>
              <div className="mt-3 space-y-2">
                {RUBRIC_MINI.map((item) => (
                  <div key={item.label} className="space-y-1">
                    <div className="flex justify-between text-[10px] font-bold text-[#2E1A4D]">
                      <span>{item.label}</span>
                      <span>{item.pct}%</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-[#EFEAF9]">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${item.color}`}
                        style={{ width: `${item.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Phase A Split Opposing Display Typography (inspired by HTML #craft .sink / .or / .swim) */}
            <motion.div
              aria-hidden="true"
              style={{ opacity: splitOpacity }}
              className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center px-6 text-center"
            >
              <span className="skillora-eyebrow mb-4 bg-white/85 px-3 py-1 rounded-full border border-[#E2DAF4] shadow-2xs">
                Cara Kerja SKILLORA
              </span>
              <div className="flex flex-wrap items-center justify-center gap-x-5 font-heading text-6xl font-extrabold uppercase leading-none tracking-tight lg:text-8xl">
                <motion.span
                  style={{ x: leftWordX }}
                  className="text-[#2E1A4D] drop-shadow-[0_4px_20px_rgba(255,255,255,0.9)]"
                >
                  MAIN.
                </motion.span>
                <span className="text-4xl text-[#EC89B0] lg:text-6xl">&amp;</span>
                <motion.span
                  style={{ x: rightWordX }}
                  className="skillora-hot-text drop-shadow-[0_4px_20px_rgba(255,255,255,0.9)]"
                >
                  BERKEMBANG.
                </motion.span>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </section>
  );
}
