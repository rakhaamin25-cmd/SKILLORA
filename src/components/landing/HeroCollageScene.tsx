"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  Check,
  Compass,
  Dice5,
  Layers,
  MessageSquareHeart,
  Play,
  QrCode,
  Sparkles,
  TrendingUp,
  Trophy,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface CollageTileConfig {
  id: string;
  tag: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  tone: string;
  iconTone: string;
  posClass: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  tilt: number;
  delay: number;
}

const COLLAGE_TILES: CollageTileConfig[] = [
  {
    id: "tile-scn",
    tag: "SCN-01",
    title: "Sustainable Campus",
    icon: Layers,
    tone: "bg-white/88 border-[#E2DAF4]",
    iconTone: "bg-[#E8F7F2] text-[#2FA884]",
    posClass: "left-4 top-20 xl:left-8 xl:top-24",
    fromX: -140,
    fromY: -60,
    toX: -220,
    toY: -110,
    tilt: -8,
    delay: 0.15,
  },
  {
    id: "tile-chg",
    tag: "CHG-COMM-01",
    title: "Communication Card",
    icon: QrCode,
    tone: "bg-white/88 border-[#E2DAF4]",
    iconTone: "bg-[#EFEAF9] text-[#7E6AE0]",
    posClass: "right-4 top-20 xl:right-10 xl:top-24",
    fromX: 140,
    fromY: -70,
    toX: 230,
    toY: -100,
    tilt: 7,
    delay: 0.22,
  },
  {
    id: "tile-sur",
    tag: "SUR-01",
    title: "Surprise −50%",
    icon: Zap,
    tone: "skillora-surprise-card",
    iconTone: "bg-[#FFF6E6] text-[#E5A13B]",
    posClass: "left-3 top-1/2 -translate-y-1/2 xl:left-6",
    fromX: -180,
    fromY: 10,
    toX: -260,
    toY: 24,
    tilt: -5,
    delay: 0.28,
  },
  {
    id: "tile-radar",
    tag: "EVALUASI",
    title: "Radar 5 Soft Skills",
    icon: TrendingUp,
    tone: "bg-white/88 border-[#E2DAF4]",
    iconTone: "bg-[#FDECF3] text-[#EC89B0]",
    posClass: "right-3 top-1/2 -translate-y-1/2 xl:right-6",
    fromX: 180,
    fromY: 15,
    toX: 260,
    toY: 32,
    tilt: 6,
    delay: 0.34,
  },
  {
    id: "tile-dice",
    tag: "BOARD GAME",
    title: "Virtual Dice + Track",
    icon: Dice5,
    tone: "bg-white/88 border-[#E2DAF4]",
    iconTone: "bg-[#EFEAF9] text-[#6A54D1]",
    posClass: "left-10 bottom-16 xl:left-16 xl:bottom-20",
    fromX: -110,
    fromY: 100,
    toX: -180,
    toY: 150,
    tilt: 6,
    delay: 0.4,
  },
  {
    id: "tile-roleplay",
    tag: "ROLEPLAY",
    title: "AI Recruiter",
    icon: MessageSquareHeart,
    tone: "bg-white/88 border-[#E2DAF4]",
    iconTone: "bg-[#FDECF3] text-[#DC5473]",
    posClass: "right-10 bottom-16 xl:right-16 xl:bottom-20",
    fromX: 110,
    fromY: 110,
    toX: 190,
    toY: 155,
    tilt: -6,
    delay: 0.46,
  },
];

function FlyingCollageTile({
  tile,
  progress,
}: {
  tile: CollageTileConfig;
  progress: MotionValue<number>;
}) {
  const Icon = tile.icon;
  const x = useTransform(progress, [0, 0.78], [0, tile.toX]);
  const y = useTransform(progress, [0, 0.78], [0, tile.toY]);
  const rotate = useTransform(progress, [0, 0.78], [tile.tilt, -tile.tilt * 1.15]);
  const opacity = useTransform(progress, [0, 0.25, 0.72], [0.95, 0.9, 0]);
  const scale = useTransform(progress, [0, 0.75], [1, 0.86]);

  return (
    <motion.div
      aria-hidden="true"
      initial={{ x: tile.fromX, y: tile.fromY, rotate: tile.tilt * 1.6, opacity: 0, scale: 0.9 }}
      animate={{ x: 0, y: 0, rotate: tile.tilt, opacity: 1, scale: 1 }}
      transition={{ duration: 0.9, delay: tile.delay, ease: [0.16, 1, 0.3, 1] }}
      style={{ x, y, rotate, opacity, scale }}
      className={`pointer-events-none absolute z-10 hidden w-44 rounded-2xl border p-3 shadow-[0_18px_40px_-16px_rgba(90,66,152,0.24)] backdrop-blur-md 2xl:flex 2xl:w-48 ${tile.tone} ${tile.posClass} items-center gap-2.5`}
    >
      <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${tile.iconTone}`}>
        <Icon className="h-4.5 w-4.5" />
      </div>
      <div className="min-w-0">
        <p className="text-[10px] font-extrabold tracking-wider text-[#6C5D85]">{tile.tag}</p>
        <p className="truncate font-heading text-xs font-bold text-[#2E1A4D]">{tile.title}</p>
      </div>
    </motion.div>
  );
}

export function HeroCollageScene() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const [answer, setAnswer] = useState<number | null>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    restDelta: 0.001,
  });

  const heroScale = useTransform(smooth, [0, 0.55, 1], [1, 1.03, 0.97]);
  const heroY = useTransform(smooth, [0, 0.9], [0, -28]);
  const previewScale = useTransform(smooth, [0, 0.5], [1, 1.04]);
  const previewRotate = useTransform(smooth, [0, 0.55], [0, -1.2]);
  const hintOpacity = useTransform(smooth, [0, 0.16], [1, 0]);
  const haloScale = useTransform(smooth, [0, 0.7], [1, 1.28]);
  const haloOpacity = useTransform(smooth, [0, 0.45, 0.95], [0.75, 0.95, 0.25]);

  return (
    <section
      id="home"
      ref={sectionRef}
      className={`relative bg-[#F5F2FB] ${reducedMotion ? "min-h-[88vh]" : "md:min-h-[170vh]"}`}
    >
      <div
        className={`${
          reducedMotion ? "relative py-24" : "relative py-24 md:sticky md:top-0 md:flex md:min-h-screen md:items-center md:py-16"
        } overflow-hidden`}
      >
        {/* Ambient lavender-pink blooms */}
        <motion.div
          aria-hidden="true"
          style={reducedMotion ? undefined : { scale: haloScale, opacity: haloOpacity }}
          className="skillora-ambient-bloom pointer-events-none absolute -right-24 -top-16 h-[28rem] w-[28rem] rounded-full blur-2xl"
        />
        <motion.div
          aria-hidden="true"
          style={reducedMotion ? undefined : { scale: haloScale, opacity: haloOpacity }}
          className="skillora-ambient-bloom pointer-events-none absolute -bottom-24 -left-24 h-[26rem] w-[26rem] rounded-full blur-2xl"
        />

        {/* Subtle geometric halo ring behind stage */}
        <div
          aria-hidden="true"
          className="skillora-halo-pulse pointer-events-none absolute left-1/2 top-1/2 hidden h-[42rem] w-[42rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#DCD2F2]/60 md:block"
        />

        {/* Flying Collage Tiles (inspired by Portfolio HTML #intro .tile) */}
        {!reducedMotion &&
          COLLAGE_TILES.map((tile) => (
            <FlyingCollageTile key={tile.id} tile={tile} progress={smooth} />
          ))}

        {/* Main Hero Content — immediately legible & interactive at scrollY = 0 */}
        <motion.div
          style={reducedMotion ? undefined : { scale: heroScale, y: heroY }}
          className="relative z-20 mx-auto grid w-full max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-12 lg:px-8"
        >
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-5"
          >
            <div className="flex flex-wrap items-center gap-3">
              <span className="skillora-eyebrow">Simulasi Digital & Hybrid Board</span>
            </div>

            <h1 className="font-heading text-5xl font-extrabold leading-[0.98] tracking-tight text-[#2E1A4D] sm:text-6xl lg:text-7xl">
              Play. Learn.{" "}
              <span className="skillora-hot-text inline-block">Grow.</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#5D5378] sm:text-lg">
              Platform simulasi interaktif untuk mengembangkan komunikasi, kepemimpinan,
              dan pengambilan keputusan melalui pengalaman dunia nyata — bukan sekadar kuis biasa.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link href="/register">
                <Button size="lg">
                  Mulai Belajar <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <a href="#game">
                <Button variant="outline" size="lg">
                  <Play className="h-4 w-4" /> Jelajahi Game
                </Button>
              </a>
              <Link href="/board-game/SKL-402">
                <Button variant="secondary" size="lg">
                  <Compass className="h-4 w-4" /> Virtual Board
                </Button>
              </Link>
            </div>

            {/* Compact capability strip */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-3 text-xs font-semibold text-[#6C5D85]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#2FA884]" /> 7 Game Siap Main
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#7E6AE0]" /> Rubrik Multi-Dimensi
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#EC89B0]" /> Mode Individu & Multiplayer
              </span>
            </div>
          </motion.div>

          {/* Interactive Quiz Battle Aperture Card */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.72, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            style={reducedMotion ? undefined : { scale: previewScale, rotate: previewRotate }}
            className="relative rounded-[2rem] bg-gradient-to-br from-[#8B7BEA] via-[#B984E3] to-[#F28AB2] p-5 shadow-[0_26px_54px_-18px_rgba(126,106,224,0.44)] sm:p-7"
          >
            <div className="skillora-float absolute -right-2 -top-5 z-10 rounded-2xl bg-[#FFD166] px-4 py-2 text-sm font-extrabold text-[#2E1A4D] shadow-lg">
              <Trophy className="mr-1 inline h-4 w-4" /> +20 XP
            </div>

            <div className="pointer-events-none absolute -bottom-4 left-6 z-10 hidden items-center gap-2 rounded-full border border-[#E2DAF4] bg-white/95 px-3.5 py-1.5 text-xs font-bold text-[#321652] shadow-md sm:inline-flex">
              <Sparkles className="h-3.5 w-3.5 text-[#7E6AE0]" /> Coba langsung di sini
            </div>

            <Card className="skillora-sheen space-y-4 border-white/80 bg-white/96 p-5 backdrop-blur-md sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <Badge>Preview Quiz Battle</Badge>
                <span className="text-xs font-semibold text-[#6C5D85]">1 / 10 soal</span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-[#EFEAF9]">
                <motion.div
                  initial={{ width: "0%" }}
                  animate={{ width: answer !== null ? "20%" : "10%" }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="skillora-bar-gradient h-full rounded-full"
                />
              </div>

              <h2 className="font-heading text-lg font-bold leading-snug text-[#2E1A4D] sm:text-xl">
                Tim berbeda pendapat tentang tenggat. Apa langkah awal yang tepat?
              </h2>

              <div className="space-y-2.5">
                {[
                  "Dengarkan kedua pihak dan petakan prioritas",
                  "Pilih tenggat tanpa berdiskusi",
                ].map((option, index) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setAnswer(index)}
                    className={`w-full rounded-xl border p-3 text-left text-sm font-semibold transition-all duration-200 cursor-pointer ${
                      answer === index
                        ? index === 0
                          ? "border-[#2FA884] bg-[#E8F7F2] text-[#2E1A4D] shadow-xs"
                          : "border-[#DC5473] bg-[#FDECF0] text-[#2E1A4D] shadow-xs"
                        : "border-[#E2DAF4] bg-[#F5F2FB] text-[#2E1A4D] hover:border-[#7E6AE0] hover:bg-[#EFEAF9]/70"
                    }`}
                  >
                    <span className="mr-1.5 inline-flex h-5 w-5 items-center justify-center rounded-md bg-white/90 text-xs font-extrabold text-[#7E6AE0] shadow-2xs">
                      {String.fromCharCode(65 + index)}
                    </span>
                    {option}
                  </button>
                ))}
              </div>

              {answer !== null && (
                <motion.p
                  initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`rounded-xl px-3 py-2 text-xs font-semibold sm:text-sm ${
                    answer === 0
                      ? "bg-[#E8F7F2] text-[#2E1A4D]"
                      : "bg-[#FDECF0] text-[#2E1A4D]"
                  }`}
                >
                  <Check className="mr-1.5 inline h-4 w-4 text-[#2FA884]" />
                  {answer === 0
                    ? "Tepat! Mendengar kedua pihak membangun kolaborasi & kejelasan prioritas."
                    : "Coba dengarkan kebutuhan kedua pihak terlebih dahulu sebelum memutuskan."}
                </motion.p>
              )}
            </Card>
          </motion.div>
        </motion.div>

        {/* Bottom scroll indicator (inspired by HTML #intro .under) */}
        {!reducedMotion && (
          <motion.div
            style={{ opacity: hintOpacity }}
            className="pointer-events-none absolute inset-x-0 bottom-5 z-20 hidden items-center justify-center md:flex"
          >
            <div className="skillora-glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold tracking-wide text-[#5D5378]">
              <span>Gulir untuk menjelajahi simulasi</span>
              <ArrowDown className="h-3.5 w-3.5 animate-bounce text-[#7E6AE0]" />
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}
