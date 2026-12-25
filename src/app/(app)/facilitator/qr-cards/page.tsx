"use client";

import React, { useEffect, useState } from "react";
import { ExternalLink, Printer, QrCode, ShieldAlert, Sparkles } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { QrCodeImage } from "@/components/board/QrTools";
import { BrandLogo } from "@/components/layout/BrandLogo";
import {
  BOARD_SKILLS,
  BOARD_SKILL_LABELS,
  CHALLENGE_CARDS,
  SCENARIO_CARDS,
  SURPRISE_CARDS,
  buildCardScanUrl,
  formatRupiah,
} from "@/lib/data/board-cards";

type DeckTab = "scenario" | "challenge" | "surprise";

export default function FacilitatorQrCardsPage() {
  const [tab, setTab] = useState<DeckTab>("scenario");
  const [baseUrl, setBaseUrl] = useState(
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  );

  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_APP_URL && typeof window !== "undefined") {
      setBaseUrl(window.location.origin);
    }
  }, []);

  return (
    <div className="space-y-6">
      {/* Header (hidden when printing) */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 no-print">
        <div>
          <Badge>
            <QrCode className="h-3.5 w-3.5" /> Hybrid QR Card Deck
          </Badge>
          <h1 className="font-heading text-3xl font-extrabold mt-1">
            Cetak QR & Kartu Fisik
          </h1>
          <p className="text-sm text-[#6C5D85]">
            Setiap QR mengarah otomatis ke <code className="font-mono text-xs bg-[#EFEAF9] px-1.5 py-0.5 rounded">{baseUrl}/board/scan</code>. Siap dicetak & dipotong untuk papan permainan kelas.
          </p>
        </div>
        <Button onClick={() => window.print()}>
          <Printer className="h-4 w-4" /> Cetak Semua Kartu
        </Button>
      </div>

      {/* Category Tabs (hidden when printing) */}
      <div className="flex flex-wrap gap-2 no-print">
        {(
          [
            ["scenario", `Scenario Cards (${SCENARIO_CARDS.length})`],
            ["challenge", `Challenge Cards (${CHALLENGE_CARDS.length})`],
            ["surprise", `Surprise Cards (${SURPRISE_CARDS.length})`],
          ] as [DeckTab, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`rounded-full px-4 py-2 text-xs font-bold border transition-all cursor-pointer ${
              tab === key
                ? "border-transparent bg-gradient-to-r from-[#7E6AE0] to-[#EC89B0] text-white shadow-sm"
                : "border-[#DCD2F2] bg-white text-[#4E387E] hover:bg-[#F5F1FC]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* SCENARIO CARDS */}
      <section className={`${tab === "scenario" ? "block" : "hidden print:block"} space-y-4`}>
        <h2 className="font-heading text-lg font-extrabold text-[#321652]">
          Scenario Cards (Petak START)
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 print:grid-cols-2 print:gap-4">
          {SCENARIO_CARDS.map((card) => {
            const url = buildCardScanUrl(baseUrl, { type: "scenario", card });
            return (
              <Card
                key={card.id}
                className="overflow-hidden border-2 border-[#CBBCEE] break-inside-avoid flex flex-col justify-between"
              >
                <div className={`bg-gradient-to-r ${card.gradientClass} p-4 text-white`}>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider opacity-90">
                      SKILLORA — SCENARIO CARD
                    </span>
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <h3 className="font-heading text-lg font-extrabold mt-1">{card.title}</h3>
                  <p className="text-[11px] opacity-90">{card.subtitle}</p>
                </div>
                <CardContent className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                  <p className="text-xs text-[#4C3D70] leading-relaxed">{card.contextPrompt}</p>
                  <div className="flex items-end justify-between gap-3 pt-2 border-t border-[#EFEAF9]">
                    <div className="space-y-1 text-[11px] text-[#5B4D78]">
                      <p><strong>Waktu:</strong> {card.durationMinutes} Menit</p>
                      <p><strong>Budget:</strong> {formatRupiah(card.initialBudget)}</p>
                      <Badge variant="outline" className="font-mono font-extrabold text-[#321652]">
                        {card.code}
                      </Badge>
                    </div>
                    <div className="text-center">
                      <QrCodeImage value={url} size={92} />
                      <p className="text-[9px] font-bold text-[#7A6A94] mt-1">Scan to Start!</p>
                    </div>
                  </div>
                  <a href={url} target="_blank" rel="noreferrer" className="no-print">
                    <Button variant="secondary" size="sm" className="w-full">
                      <ExternalLink className="h-3.5 w-3.5" /> Simulasi Scan
                    </Button>
                  </a>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* CHALLENGE CARDS GROUPED BY SKILL */}
      <section className={`${tab === "challenge" ? "block" : "hidden print:block"} space-y-6`}>
        {BOARD_SKILLS.map((skill) => {
          const cards = CHALLENGE_CARDS.filter((c) => c.skill === skill);
          if (!cards.length) return null;
          return (
            <div key={skill} className="space-y-3">
              <h2 className="font-heading text-lg font-extrabold text-[#321652]">
                Challenge Cards — {BOARD_SKILL_LABELS[skill]}
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 print:grid-cols-2 print:gap-4">
                {cards.map((card) => {
                  const url = buildCardScanUrl(baseUrl, { type: "challenge", card });
                  return (
                    <Card
                      key={card.id}
                      className="overflow-hidden border-2 border-[#CBBCEE] break-inside-avoid flex flex-col justify-between"
                    >
                      <div className="bg-gradient-to-r from-[#7E6AE0] to-[#A799EB] p-4 text-white">
                        <p className="text-[10px] font-extrabold uppercase tracking-wider opacity-90">
                          SKILLORA — CHALLENGE CARD
                        </p>
                        <h3 className="font-heading text-base font-extrabold mt-0.5">{card.title}</h3>
                        <Badge className="mt-1.5 bg-white/20 text-white border-0 text-[10px]">
                          {BOARD_SKILL_LABELS[card.skill]}
                        </Badge>
                      </div>
                      <CardContent className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                        <p className="text-xs text-[#4C3D70] leading-relaxed">
                          {card.instructionTemplate.replace("{{missionTitle}}", "[Misi Aktif]")}
                        </p>
                        <div className="flex items-end justify-between gap-3 pt-2 border-t border-[#EFEAF9]">
                          <div className="space-y-1">
                            <p className="text-[11px] text-[#5B4D78]">
                              <strong>Durasi:</strong> {Math.round(card.durationSeconds / 60)} Menit
                            </p>
                            <Badge variant="outline" className="font-mono font-extrabold text-[#321652]">
                              {card.code}
                            </Badge>
                          </div>
                          <div className="text-center">
                            <QrCodeImage value={url} size={92} />
                            <p className="text-[9px] font-bold text-[#7A6A94] mt-1">Scan Challenge</p>
                          </div>
                        </div>
                        <a href={url} target="_blank" rel="noreferrer" className="no-print">
                          <Button variant="secondary" size="sm" className="w-full">
                            <ExternalLink className="h-3.5 w-3.5" /> Simulasi Scan
                          </Button>
                        </a>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>

      {/* SURPRISE CARDS */}
      <section className={`${tab === "surprise" ? "block" : "hidden print:block"} space-y-4`}>
        <h2 className="font-heading text-lg font-extrabold text-[#321652]">
          Surprise Cards (Kondisi Tak Terduga)
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 print:grid-cols-2 print:gap-4">
          {SURPRISE_CARDS.map((card) => {
            const url = buildCardScanUrl(baseUrl, { type: "surprise", card });
            return (
              <Card
                key={card.id}
                className="overflow-hidden skillora-surprise-card break-inside-avoid flex flex-col justify-between"
              >
                <div className="skillora-surprise-header p-4 text-white">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider">
                      SURPRISE CARD!
                    </span>
                    <ShieldAlert className="h-4 w-4" />
                  </div>
                  <h3 className="font-heading text-lg font-extrabold mt-0.5">{card.title}</h3>
                </div>
                <CardContent className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                  <p className="text-xs text-[#6F4C24] leading-relaxed">
                    {card.modifierTemplate.replace("{{missionTitle}}", "[Misi Aktif]")}
                  </p>
                  <div className="flex items-end justify-between gap-3 pt-2 border-t border-[#F0D3B5]">
                    <div className="space-y-1">
                      <Badge variant="warning" className="text-[10px]">
                        Adaptasi +{card.adaptationBonusPoints} Poin
                      </Badge>
                      <br />
                      <Badge variant="outline" className="font-mono font-extrabold text-[#321652] bg-white">
                        {card.code}
                      </Badge>
                    </div>
                    <div className="text-center">
                      <QrCodeImage value={url} size={92} />
                      <p className="text-[9px] font-bold text-[#8A5A1A] mt-1">Scan Event</p>
                    </div>
                  </div>
                  <a href={url} target="_blank" rel="noreferrer" className="no-print">
                    <Button variant="warning" size="sm" className="w-full">
                      <ExternalLink className="h-3.5 w-3.5" /> Simulasi Scan
                    </Button>
                  </a>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      <div className="hidden print:flex items-center justify-between pt-4 border-t border-[#E2DAF4] text-[10px] text-[#6C5D85]">
        <BrandLogo compact showTagline />
        <span>Gunting mengikuti garis batas kartu · 100% Terintegrasi dengan SKILLORA</span>
      </div>
    </div>
  );
}
