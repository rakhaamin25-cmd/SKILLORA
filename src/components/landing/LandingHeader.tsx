"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { Button } from "@/components/ui/button";

const NAV_LINKS = [
  { href: "#home", label: "Beranda", offsetRatio: 0 },
  { href: "#fitur", label: "Fitur", offsetRatio: 0.25 },
  { href: "#game", label: "Katalog Game", offsetRatio: 0.04 },
  { href: "#cara", label: "Cara Kerja", offsetRatio: 0.08 },
  { href: "#fasilitator", label: "Fasilitator", offsetRatio: 0 },
];

export function LandingHeader() {
  const reducedMotion = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
    offsetRatio: number
  ) => {
    const id = href.slice(1);
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    setMenuOpen(false);
    const isDesktop = window.innerWidth >= 768;
    const extra =
      !reducedMotion && isDesktop ? el.offsetHeight * offsetRatio * 0.6 : 0;
    window.scrollTo({
      top: Math.max(0, el.offsetTop + extra),
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-[#E2DAF4]/90 bg-white/88 shadow-[0_10px_30px_-14px_rgba(90,66,152,0.16)] backdrop-blur-lg"
          : "border-b border-transparent bg-[#F5F2FB]/65 backdrop-blur-sm"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <BrandLogo href="#home" showTagline />

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-1 rounded-full border border-[#E2DAF4]/80 bg-white/75 p-1 shadow-[0_4px_16px_-8px_rgba(90,66,152,0.14)] backdrop-blur-md lg:flex"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => handleNavClick(e, item.href, item.offsetRatio)}
              className="rounded-full px-3.5 py-1.5 text-sm font-semibold text-[#5D5378] transition-colors duration-200 hover:bg-[#EFEAF9] hover:text-[#321652]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/login" className="hidden sm:inline-flex">
            <Button variant="ghost" size="sm">
              Masuk
            </Button>
          </Link>
          <Link href="/register" className="hidden sm:inline-flex">
            <Button size="sm">Daftar</Button>
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2DAF4] bg-white/90 text-[#2E1A4D] shadow-xs transition-colors hover:bg-[#EFEAF9] lg:hidden cursor-pointer"
          >
            {menuOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="border-t border-[#E2DAF4] bg-white/95 px-4 pb-5 pt-3 shadow-[0_18px_40px_-16px_rgba(90,66,152,0.22)] backdrop-blur-lg lg:hidden"
          >
            <nav aria-label="Navigasi seluler" className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.href, item.offsetRatio)}
                  className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#2E1A4D] transition-colors hover:bg-[#EFEAF9] hover:text-[#7E6AE0]"
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[#F2EDF9] pt-3 sm:hidden">
              <Link href="/login" onClick={() => setMenuOpen(false)}>
                <Button variant="outline" size="sm" className="w-full">
                  Masuk
                </Button>
              </Link>
              <Link href="/register" onClick={() => setMenuOpen(false)}>
                <Button size="sm" className="w-full">
                  Daftar
                </Button>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
