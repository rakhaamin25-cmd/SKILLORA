"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Dice5,
  Leaf,
  MessageSquareHeart,
  Play,
  Rocket,
  ShieldAlert,
  Sparkles,
  Target,
  Users,
  X,
} from "lucide-react";
import { DEMO_GAMES } from "@/lib/data/games";
import type { GameItem } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { idLabel } from "@/lib/i18n/indonesian";

const GAME_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Leaf,
  Briefcase,
  MessageSquareHeart,
  Rocket,
  ShieldAlert,
  Dice5,
  Compass,
  Sparkles,
};

const TYPE_LABEL: Record<string, string> = {
  scenario: "Skenario Interaktif",
  roleplay: "Roleplay AI",
  board_game: "Board Game Digital",
  quiz: "Quiz Battle",
};

function ShowcaseCard({
  game,
  index,
  onQuickView,
}: {
  game: GameItem;
  index: number;
  onQuickView: (game: GameItem) => void;
}) {
  const Icon = GAME_ICONS[game.iconName] ?? Sparkles;
  const numberLabel = String(index + 1).padStart(2, "0");

  return (
    <article
      className={`group relative flex h-[430px] w-[82vw] max-w-[400px] shrink-0 snap-center flex-col justify-between overflow-hidden rounded-[2rem] bg-gradient-to-br p-5 text-white shadow-[0_24px_48px_-18px_rgba(90,66,152,0.32)] transition-transform duration-300 hover:-translate-y-1 sm:h-[460px] sm:w-[390px] sm:p-6 ${game.accentGradient}`}
    >
      {/* Subtle light bloom & sheen overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full bg-white/22 blur-2xl transition-transform duration-500 group-hover:scale-110"
      />
      <div aria-hidden="true" className="skillora-sheen pointer-events-none absolute inset-0" />

      {/* Top row: number & gameplay badge */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <span className="rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold backdrop-blur-sm">
          {TYPE_LABEL[game.gameplayType] ?? game.gameplayType}
        </span>
        <span className="font-heading text-xs font-extrabold tracking-widest text-white/80">
          {numberLabel} / {String(DEMO_GAMES.length).padStart(2, "0")}
        </span>
      </div>

      {/* Oversized editorial display typography (inspired by HTML .card h3) */}
      <div className="relative z-10 my-auto flex items-start justify-between gap-3 py-4">
        <h3 className="font-heading text-4xl font-extrabold uppercase leading-[0.9] tracking-tight text-white/95 sm:text-[2.65rem]">
          {game.title}
        </h3>
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/30 bg-white/20 shadow-lg backdrop-blur-md transition-transform duration-500 group-hover:-translate-y-1 group-hover:rotate-6 group-hover:scale-105">
          <Icon className="h-7 w-7 text-white" />
        </div>
      </div>

      {/* Bottom frosted note card (inspired by HTML .card .note) */}
      <div className="relative z-10 space-y-3 rounded-2xl border border-white/80 bg-white/92 p-4 text-[#2E1A4D] shadow-lg backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-[#7E6AE0]">
          <span className="uppercase tracking-wider">{idLabel(game.category)}</span>
          <span className="inline-flex items-center gap-1 text-[#6C5D85]">
            <Clock className="h-3 w-3 text-[#7E6AE0]" /> {game.durationMinutes} mnt ·{" "}
            <Users className="h-3 w-3 text-[#2FA884]" /> {game.maxPlayers}
          </span>
        </div>

        <p className="line-clamp-2 text-xs leading-relaxed text-[#5D5378] sm:text-sm">
          {game.subtitle}
        </p>

        <div className="flex flex-wrap gap-1.5">
          {game.skills.slice(0, 2).map((skill) => (
            <Badge key={skill} variant="neutral" className="text-[10px]">
              {idLabel(skill)}
            </Badge>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={() => onQuickView(game)}
            className="inline-flex h-9 items-center justify-center rounded-xl border border-[#DCD2F2] bg-white px-3 text-xs font-bold text-[#2E1A4D] transition-colors hover:border-[#A799EB] hover:bg-[#EFEAF9] cursor-pointer"
          >
            Detail Cepat
          </button>
          <Link
            href={`/games/${game.slug}`}
            className="inline-flex h-9 items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-[#7E6AE0] via-[#9175E2] to-[#C681CF] px-3 text-xs font-bold text-white shadow-sm transition-all hover:brightness-105"
          >
            Mainkan <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function HorizontalGamesScene() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackViewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const mobileScrollRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [selectedGame, setSelectedGame] = useState<GameItem | null>(null);
  const [maxShift, setMaxShift] = useState(1400);
  const [activeIndex, setActiveIndex] = useState(1);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    restDelta: 0.001,
  });

  useEffect(() => {
    const measure = () => {
      if (!trackRef.current || !trackViewportRef.current) return;
      const shift = Math.max(
        0,
        trackRef.current.scrollWidth - trackViewportRef.current.clientWidth + 48
      );
      setMaxShift(shift);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  useEffect(() => {
    const unsub = scrollYProgress.on("change", (v) => {
      const idx = Math.min(
        DEMO_GAMES.length,
        Math.max(1, Math.round(v * (DEMO_GAMES.length - 1)) + 1)
      );
      setActiveIndex(idx);
    });
    return () => unsub();
  }, [scrollYProgress]);

  useEffect(() => {
    if (!selectedGame) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedGame(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedGame]);

  const x = useTransform(smooth, [0.05, 0.95], [0, -maxShift]);
  const barScaleX = useTransform(smooth, [0.05, 0.95], [0.08, 1]);

  const scrollMobile = (direction: -1 | 1) => {
    if (!mobileScrollRef.current) return;
    mobileScrollRef.current.scrollBy({
      left: direction * 340,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <section
      id="game"
      ref={sectionRef}
      className={`relative bg-[#F5F2FB] ${reducedMotion ? "py-16" : "py-16 md:h-[260vh] md:py-0"}`}
    >
      <div
        className={`${
          reducedMotion
            ? "relative"
            : "relative md:sticky md:top-0 md:flex md:h-screen md:flex-col md:justify-center"
        } overflow-hidden`}
      >
        {/* Header Row */}
        <div className="mx-auto mb-6 flex w-full max-w-7xl flex-wrap items-end justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="space-y-2">
            <span className="skillora-eyebrow">Katalog Simulasi</span>
            <h2 className="font-heading text-3xl font-extrabold tracking-tight text-[#2E1A4D] sm:text-4xl lg:text-5xl">
              Jelajahi{" "}
              <span className="skillora-hot-text">7 simulasi</span> siap main.
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden rounded-full border border-[#E2DAF4] bg-white/85 px-3.5 py-1.5 font-heading text-xs font-extrabold text-[#321652] shadow-2xs md:inline-flex">
              {String(activeIndex).padStart(2, "0")} / {String(DEMO_GAMES.length).padStart(2, "0")}
            </span>
            <div className="flex items-center gap-2 md:hidden">
              <button
                type="button"
                onClick={() => scrollMobile(-1)}
                aria-label="Geser ke kiri"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E2DAF4] bg-white text-[#2E1A4D] shadow-2xs cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollMobile(1)}
                aria-label="Geser ke kanan"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E2DAF4] bg-white text-[#2E1A4D] shadow-2xs cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <Link href="/games" className="hidden sm:inline-flex">
              <Button variant="outline" size="sm">
                Semua Game <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Desktop Scroll-Linked Horizontal Track */}
        {!reducedMotion && (
          <div ref={trackViewportRef} className="hidden w-full overflow-hidden pl-6 md:block lg:pl-12">
            <motion.div
              ref={trackRef}
              style={{ x }}
              className="flex w-max items-stretch gap-6 pr-12"
            >
              {DEMO_GAMES.map((game, index) => (
                <ShowcaseCard
                  key={game.id}
                  game={game}
                  index={index}
                  onQuickView={setSelectedGame}
                />
              ))}
            </motion.div>
          </div>
        )}

        {/* Mobile & Reduced Motion Native Touch Carousel */}
        <div
          ref={mobileScrollRef}
          className={`skillora-no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:px-6 ${
            reducedMotion ? "" : "md:hidden"
          }`}
        >
          {DEMO_GAMES.map((game, index) => (
            <ShowcaseCard
              key={game.id}
              game={game}
              index={index}
              onQuickView={setSelectedGame}
            />
          ))}
        </div>

        {/* Bottom Scroll Progress Indicator (inspired by HTML #work .bar) */}
        {!reducedMotion && (
          <div className="mx-auto mt-7 hidden w-full max-w-7xl items-center gap-4 px-4 sm:px-6 md:flex lg:px-8">
            <span className="text-xs font-semibold text-[#6C5D85]">
              Gulir ke bawah untuk menggeser katalog
            </span>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#E2DAF4]">
              <motion.div
                style={{ scaleX: barScaleX }}
                className="skillora-bar-gradient h-full origin-left rounded-full"
              />
            </div>
            <Link href="/games" className="skillora-link-underline text-xs font-bold text-[#321652]">
              Lihat Katalog Penuh
            </Link>
          </div>
        )}
      </div>

      {/* Quick-View Game Modal (inspired by HTML <dialog>) */}
      <AnimatePresence>
        {selectedGame && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedGame(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#2E1A4D]/45 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="quick-view-title"
          >
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-[1.75rem] border border-[#E2DAF4] bg-white shadow-[0_32px_68px_-20px_rgba(46,26,77,0.42)]"
            >
              <div
                className={`relative bg-gradient-to-br p-6 text-white ${selectedGame.accentGradient}`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedGame(null)}
                  aria-label="Tutup detail game"
                  className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-sm transition-colors hover:bg-white/35 cursor-pointer"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
                <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold backdrop-blur-xs">
                  {TYPE_LABEL[selectedGame.gameplayType] ?? selectedGame.gameplayType} ·{" "}
                  {idLabel(selectedGame.category)}
                </span>
                <h3
                  id="quick-view-title"
                  className="mt-3 font-heading text-3xl font-extrabold tracking-tight"
                >
                  {selectedGame.title}
                </h3>
                <p className="mt-1.5 text-sm text-white/90">{selectedGame.subtitle}</p>
              </div>

              <div className="space-y-5 p-6">
                <p className="text-sm leading-relaxed text-[#5D5378]">
                  {selectedGame.description}
                </p>

                <div className="flex flex-wrap gap-2">
                  {selectedGame.skills.map((skill) => (
                    <Badge key={skill} variant="neutral">
                      {idLabel(skill)}
                    </Badge>
                  ))}
                </div>

                {selectedGame.learningObjectives?.length > 0 && (
                  <div className="space-y-2 rounded-2xl border border-[#E2DAF4] bg-[#F5F2FB] p-4">
                    <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#7E6AE0]">
                      <Target className="h-3.5 w-3.5" /> Tujuan Pembelajaran
                    </p>
                    <ul className="space-y-1.5 text-xs leading-relaxed text-[#2E1A4D] sm:text-sm">
                      {selectedGame.learningObjectives.slice(0, 3).map((obj) => (
                        <li key={obj} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#EC89B0]" />
                          <span>{obj}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="flex items-center justify-between gap-4 border-t border-[#F2EDF9] pt-4 text-xs font-semibold text-[#6C5D85]">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-[#7E6AE0]" /> {selectedGame.durationMinutes} menit
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="h-4 w-4 text-[#2FA884]" /> {selectedGame.minPlayers}–{selectedGame.maxPlayers} pemain
                  </span>
                </div>

                <div className="grid gap-2.5 sm:grid-cols-2">
                  <Link href={`/games/${selectedGame.slug}`} onClick={() => setSelectedGame(null)}>
                    <Button variant="outline" className="w-full">
                      Lihat Halaman Game
                    </Button>
                  </Link>
                  <Link
                    href={
                      selectedGame.mode === "multiplayer"
                        ? `/games/${selectedGame.slug}`
                        : `/play/${selectedGame.slug}`
                    }
                    onClick={() => setSelectedGame(null)}
                  >
                    <Button className="w-full">
                      <Play className="h-4 w-4" />{" "}
                      {selectedGame.mode === "multiplayer" ? "Buka Ruang" : "Mulai Main"}
                    </Button>
                  </Link>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
