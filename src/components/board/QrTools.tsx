"use client";

import React, { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { Camera, KeyRound, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form-controls";
import {
  CHALLENGE_CARDS,
  SCENARIO_CARDS,
  SURPRISE_CARDS,
} from "@/lib/data/board-cards";

/**
 * Generates a real scannable QR code data URL via `qrcode`.
 */
export function QrCodeImage({
  value,
  size = 160,
  className = "",
}: {
  value: string;
  size?: number;
  className?: string;
}) {
  const [dataUrl, setDataUrl] = useState<string>("");

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(value, {
      width: size * 2,
      margin: 1,
      color: { dark: "#321652", light: "#FFFFFF" },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [value, size]);

  if (!dataUrl) {
    return (
      <div
        className={`rounded-xl bg-[#F3EFFA] animate-pulse ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <img
      src={dataUrl}
      alt={`QR Code ${value}`}
      width={size}
      height={size}
      className={`rounded-xl border border-[#E2DAF4] bg-white p-1 ${className}`}
    />
  );
}

/**
 * In-App QR Scanner modal with live camera stream (BarcodeDetector when supported)
 * + manual code input fallback for desktop browsers without camera.
 */
export function InAppQrScannerModal({
  open,
  onClose,
  onDetected,
}: {
  open: boolean;
  onClose: () => void;
  onDetected: (codeOrUrl: string) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [cameraError, setCameraError] = useState("");
  const [manualCode, setManualCode] = useState("");

  useEffect(() => {
    if (!open) return;
    let stream: MediaStream | null = null;
    let pollId: ReturnType<typeof setInterval> | null = null;
    setCameraError("");

    async function startCamera() {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          setCameraError("Browser tidak mendukung akses kamera. Gunakan input kode manual di bawah.");
          return;
        }
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }

        // Use native BarcodeDetector if available (Chrome Android / Edge / modern browsers)
        const BD = (window as unknown as { BarcodeDetector?: new (opts: { formats: string[] }) => { detect: (el: HTMLVideoElement) => Promise<{ rawValue: string }[]> } }).BarcodeDetector;
        if (BD && videoRef.current) {
          const detector = new BD({ formats: ["qr_code"] });
          pollId = setInterval(async () => {
            if (!videoRef.current) return;
            try {
              const results = await detector.detect(videoRef.current);
              if (results?.[0]?.rawValue) {
                onDetected(results[0].rawValue);
                onClose();
              }
            } catch {
              // ignore transient decode errors
            }
          }, 500);
        } else {
          setCameraError("Kamera aktif, tetapi deteksi otomatis QR belum didukung browser ini. Ketik kode kartu di bawah (mis. CHG-COMM-01).");
        }
      } catch {
        setCameraError("Izin kamera ditolak atau kamera tidak tersedia. Gunakan simulasi input kode manual.");
      }
    }

    startCamera();
    return () => {
      if (pollId) clearInterval(pollId);
      if (stream) stream.getTracks().forEach((t) => t.stop());
    };
  }, [open, onClose, onDetected]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2E1A4D]/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-[#E2DAF4] bg-white p-5 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-heading text-lg font-extrabold text-[#2E1A4D] flex items-center gap-2">
            <Camera className="h-5 w-5 text-[#7E6AE0]" /> Pemindai QR Kartu
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#6C5D85] hover:bg-[#EFEAF9] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="relative overflow-hidden rounded-xl border-2 border-dashed border-[#A799EB] bg-[#1C1230] aspect-video flex items-center justify-center">
          <video ref={videoRef} playsInline muted className="h-full w-full object-cover" />
          <div className="pointer-events-none absolute inset-6 rounded-xl border-2 border-[#F28AB2]/90" />
        </div>
        {cameraError && (
          <p className="rounded-lg bg-[#FFF8EC] border border-[#F2D5B8] p-2.5 text-[11px] text-[#8A5A1A]">
            {cameraError}
          </p>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!manualCode.trim()) return;
            onDetected(manualCode.trim());
            setManualCode("");
            onClose();
          }}
          className="space-y-2 pt-2 border-t border-[#EFEAF9]"
        >
          <p className="text-xs font-bold text-[#321652] flex items-center gap-1.5">
            <KeyRound className="h-3.5 w-3.5 text-[#7E6AE0]" /> Input Kode Kartu Manual (Fallback)
          </p>
          <div className="flex gap-2">
            <Input
              placeholder="Contoh: SCN-01, CHG-COMM-01, SUR-01"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value.toUpperCase())}
              className="uppercase font-mono"
            />
            <Button type="submit">Buka</Button>
          </div>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {[...SCENARIO_CARDS.slice(0, 2), ...CHALLENGE_CARDS.slice(0, 2), SURPRISE_CARDS[0]].map((c) => (
              <button
                key={c.code}
                type="button"
                onClick={() => {
                  onDetected(c.code);
                  onClose();
                }}
                className="rounded-md bg-[#EFEAF9] px-2 py-1 text-[10px] font-mono font-bold text-[#321652] hover:bg-[#E1D6F6] cursor-pointer"
              >
                {c.code}
              </button>
            ))}
          </div>
        </form>
      </div>
    </div>
  );
}
