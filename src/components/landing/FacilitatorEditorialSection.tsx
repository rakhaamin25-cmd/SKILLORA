"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  GraduationCap,
  QrCode,
  Radio,
  Timer,
} from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { Button } from "@/components/ui/button";

const EDITORIAL_ITEMS = [
  {
    title: "Buat & kelola sesi Hybrid Board + kode ruang",
    desc: "Pilih skenario seragam atau berbeda tiap kelompok, lalu bagikan kode & QR login.",
  },
  {
    title: "Live monitoring tahapan tim & verifikasi timestamp",
    desc: "Pantau waktu scan hingga submit jawaban secara otomatis untuk menjaga sportivitas.",
  },
  {
    title: "Penilaian rubrik 5 soft skills + bonus adaptasi",
    desc: "Beri skor skala 1–5 dan catatan feedback yang langsung tersinkron ke layar siswa.",
  },
  {
    title: "Cetak kartu QR & ekspor laporan CSV / PDF",
    desc: "Halaman cetak siap potong dengan @media print dan rekap performa kelas lengkap.",
  },
];

const LIVE_TEAMS = [
  {
    name: "Tim Garuda",
    stage: "Challenge: Leadership",
    budget: "Rp350k",
    badge: "Aktif",
    tone: "bg-[#E8F7F2] text-[#2FA884]",
  },
  {
    name: "Tim Elang",
    stage: "Submitted · Menunggu Nilai",
    budget: "Rp250k",
    badge: "Cek Rubrik",
    tone: "bg-[#FFF6E6] text-[#E5A13B]",
  },
  {
    name: "Tim Rajawali",
    stage: "Surprise Card: −20%",
    budget: "Rp400k",
    badge: "Adaptasi",
    tone: "bg-[#FDECF3] text-[#EC89B0]",
  },
];

const FOOTER_LINKS = [
  { href: "#home", label: "Beranda" },
  { href: "#fitur", label: "Fitur" },
  { href: "#game", label: "Katalog Game" },
  { href: "#cara", label: "Cara Kerja" },
];

export function FacilitatorEditorialSection() {
  const reducedMotion = useReducedMotion();

  return (
    <>
      <section id="fasilitator" className="relative bg-[#F5F2FB] py-20 lg:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:px-8">
          {/* Left Column: Live Facilitator Command Center Preview */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            <div
              aria-hidden="true"
              className="skillora-ambient-bloom pointer-events-none absolute -inset-6 rounded-[2.5rem] opacity-75 blur-2xl"
            />
            <div className="skillora-sheen relative rounded-[2rem] border border-[#E2DAF4] bg-white p-5 shadow-[0_26px_54px_-20px_rgba(90,66,152,0.22)] sm:p-6">
              {/* Top live header bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F2EDF9] pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#7E6AE0] to-[#EC89B0] text-white shadow-sm">
                    <Radio className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-heading text-sm font-extrabold text-[#2E1A4D]">
                      Live Monitor · SKL-402
                    </p>
                    <p className="text-xs text-[#6C5D85]">
                      Mission 01: Sustainable Campus
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFEAF9] px-3 py-1.5 font-heading text-xs font-extrabold text-[#321652]">
                  <Timer className="h-3.5 w-3.5 text-[#7E6AE0]" /> 28:15
                </span>
              </div>

              {/* Team status rows */}
              <div className="mt-4 space-y-2.5">
                {LIVE_TEAMS.map((team) => (
                  <div
                    key={team.name}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E2DAF4] bg-[#F5F2FB]/70 px-4 py-3 transition-colors hover:bg-[#EFEAF9]/70"
                  >
                    <div>
                      <p className="font-heading text-sm font-bold text-[#2E1A4D]">
                        {team.name}
                      </p>
                      <p className="text-xs text-[#6C5D85]">{team.stage}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#321652]">
                        {team.budget}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${team.tone}`}
                      >
                        {team.badge}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Mini grading strip */}
              <div className="mt-4 rounded-2xl border border-[#E2DAF4] bg-gradient-to-r from-[#EFEAF9]/80 to-[#FDECF3]/70 p-4">
                <div className="flex items-center justify-between text-xs font-bold text-[#321652]">
                  <span className="inline-flex items-center gap-1.5">
                    <GraduationCap className="h-4 w-4 text-[#7E6AE0]" /> Rata-rata Kelas
                  </span>
                  <span className="text-[#7E6AE0]">4.3 / 5.0</span>
                </div>
                <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-white/90">
                  <div className="skillora-bar-gradient h-full w-[86%] rounded-full" />
                </div>
                <p className="mt-2 text-[11px] text-[#5D5378]">
                  Tersinkron otomatis dengan lembar kerja dan grafik radar siswa.
                </p>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Editorial Copy & Hairline List (inspired by HTML #about) */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-6"
          >
            <div className="space-y-3">
              <span className="skillora-eyebrow">Ruang Fasilitator &amp; Institusi</span>
              <h2 className="font-heading text-3xl font-extrabold leading-tight tracking-tight text-[#2E1A4D] sm:text-4xl lg:text-[2.6rem]">
                Pantau kelas, nilai rubrik, dan cetak kartu QR secara{" "}
                <span className="skillora-hot-text">real-time.</span>
              </h2>
            </div>

            <ul className="skillora-editorial-list">
              {EDITORIAL_ITEMS.map((item) => (
                <li key={item.title} className="flex items-start gap-3 py-3.5 pr-2">
                  <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#2FA884]" />
                  <div>
                    <p className="font-heading text-sm font-bold text-[#2E1A4D]">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#5D5378] sm:text-sm">
                      {item.desc}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link href="/login">
                <Button size="lg">
                  Masuk Fasilitator <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/board/scan">
                <Button variant="outline" size="lg">
                  <QrCode className="h-4 w-4" /> Coba Hybrid QR
                </Button>
              </Link>
              <Link
                href="/register"
                className="skillora-link-underline px-2 text-sm font-bold text-[#321652]"
              >
                Daftar Gratis
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <footer className="bg-[#2E1A4D] py-10 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div className="space-y-2">
            <BrandLogo dark showTagline />
            <p className="text-xs text-white/65">
              © 2026 SKILLORA · Play. Learn. Grow.
            </p>
          </div>

          <nav aria-label="Navigasi footer" className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-white/75 transition-colors hover:text-white"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <a
            href="#home"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-white/20"
          >
            Kembali ke atas <ArrowUp className="h-3.5 w-3.5" />
          </a>
        </div>
      </footer>
    </>
  );
}
