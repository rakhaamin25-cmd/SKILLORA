import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Official SKILLORA open-book + rising star-person gradient emblem
 * harmonized with the brand's periwinkle-lavender -> soft pink palette.
 */
export function SkilloraMark({ className = "h-10 w-10" }: { className?: string }) {
  const uid = React.useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 128 128"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`sk_grad_${uid}`} x1="16" y1="20" x2="112" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8B7BEA" />
          <stop offset="52%" stopColor="#B984E3" />
          <stop offset="100%" stopColor="#F28AB2" />
        </linearGradient>
        <linearGradient id={`sk_star_${uid}`} x1="38" y1="10" x2="90" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9A8CF5" />
          <stop offset="100%" stopColor="#F590B3" />
        </linearGradient>
      </defs>
      {/* Rising Star */}
      <path
        d="M64 12L73.2 30.8L93.8 33.8L78.9 48.3L82.4 68.8L64 59.1L45.6 68.8L49.1 48.3L34.2 33.8L54.8 30.8L64 12Z"
        fill={`url(#sk_star_${uid})`}
      />
      {/* Open Book Left Page */}
      <path
        d="M21 43C36 41 50 47 61 57V104C49 95 36 91 21 93V43Z"
        fill={`url(#sk_grad_${uid})`}
      />
      {/* Open Book Right Page */}
      <path
        d="M107 43C92 41 78 47 67 57V104C79 95 92 91 107 93V43Z"
        fill={`url(#sk_grad_${uid})`}
      />
      {/* Outer Book Covers */}
      <path
        d="M14 54V98C33 93 50 97 64 110C78 97 95 93 114 98V54H108V92C93 89 78 92 64 103C50 92 35 89 20 92V54H14Z"
        fill={`url(#sk_grad_${uid})`}
      />
      {/* White halo separating rising figure from book & star */}
      <circle cx="64" cy="48" r="10.2" fill="#FFFFFF" />
      <circle cx="64" cy="48" r="6.4" fill={`url(#sk_grad_${uid})`} />
      <path
        d="M64 60.5C57 60.5 50.5 56.5 43.2 52C38.2 49 34.8 55 40.2 59.4C45.8 63.8 53 67.2 56.2 71.2C53 77.6 46.8 84.8 40.6 88.8C37.2 91 40.4 96.4 45.8 93.8C56.2 88.8 64.2 78.2 72.4 64.2C76.6 57 81.8 49.2 86.2 44.8C89.2 41.8 84.8 36.6 80.6 40.8C75.4 46 70.2 55.2 64 60.5Z"
        fill="#FFFFFF"
      />
      <path
        d="M64 62.6C57.6 62.6 51.6 58.6 45.4 54.8C42.2 52.8 40.2 55.9 43 58.2C48.8 62.8 56 66.5 58.9 70.4C55.8 77.2 49.8 85 44 89.2C42.2 90.5 43.8 92.8 46.6 91.4C55.8 86.8 63 76.8 70.2 64.4C74.2 57.4 79.4 49.8 83.2 45.8C84.8 44 82.8 41.6 80.8 43.6C75.8 48.6 70.2 57.6 64 62.6Z"
        fill={`url(#sk_grad_${uid})`}
      />
    </svg>
  );
}

export function BrandLogo({
  href = "/",
  className,
  showTagline = false,
  dark = false,
  compact = false,
}: {
  href?: string;
  className?: string;
  showTagline?: boolean;
  dark?: boolean;
  compact?: boolean;
}) {
  return (
    <Link href={href} className={cn("inline-flex items-center gap-2.5 group", className)}>
      <div
        className={cn(
          "relative flex shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105",
          dark ? "bg-white/95 p-1 shadow-sm" : "bg-transparent",
          compact ? "h-9 w-9" : "h-10 w-10"
        )}
      >
        <SkilloraMark className={compact ? "h-8 w-8" : "h-10 w-10"} />
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={cn(
            "font-heading font-extrabold tracking-[0.04em]",
            compact ? "text-base" : "text-lg",
            dark ? "text-white" : "text-[#321652]"
          )}
        >
          SKILLORA
        </span>
        {showTagline && (
          <span
            className={cn(
              "mt-0.5 text-[10px] font-semibold tracking-wide",
              dark ? "text-white/80" : "text-[#7A6A94]"
            )}
          >
            Play • Learn • Grow
          </span>
        )}
      </div>
    </Link>
  );
}
