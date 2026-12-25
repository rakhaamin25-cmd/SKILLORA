"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface Spinning3DDiceProps {
  value: number;
  rolling: boolean;
  rollCount?: number;
  size?: number;
  onClick?: () => void;
  disabled?: boolean;
  showImpactBurst?: boolean;
  className?: string;
}

/**
 * Target cube rotations [rotateX, rotateY] so the requested face points directly
 * toward the viewer. Spin offsets added on top are strict multiples of 360deg so
 * every landing face stays mathematically exact while tumbling smoothly.
 */
const FACE_TARGET_ROTATIONS: Record<number, [number, number]> = {
  1: [0, 0],     // Front face
  2: [0, -90],   // Right face
  3: [-90, 0],   // Top face
  4: [90, 0],    // Bottom face
  5: [0, 90],    // Left face
  6: [0, 180],   // Back face
};

const PIP_POSITIONS: Record<number, Array<[number, number]>> = {
  1: [[50, 50]],
  2: [
    [28, 28],
    [72, 72],
  ],
  3: [
    [28, 28],
    [50, 50],
    [72, 72],
  ],
  4: [
    [28, 28],
    [72, 28],
    [28, 72],
    [72, 72],
  ],
  5: [
    [28, 28],
    [72, 28],
    [50, 50],
    [28, 72],
    [72, 72],
  ],
  6: [
    [28, 24],
    [72, 24],
    [28, 50],
    [72, 50],
    [28, 76],
    [72, 76],
  ],
};

function DiceFace({
  face,
  size,
  transform,
}: {
  face: number;
  size: number;
  transform: string;
}) {
  const pips = PIP_POSITIONS[face] ?? PIP_POSITIONS[1];
  const pipSize = Math.max(6, Math.round(size * (face === 1 ? 0.22 : 0.175)));
  const radius = Math.max(8, Math.round(size * 0.2));

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 backface-hidden"
      style={{
        width: size,
        height: size,
        transform,
        backfaceVisibility: "hidden",
        WebkitBackfaceVisibility: "hidden",
        borderRadius: radius,
        background:
          "linear-gradient(145deg, #FFFFFF 0%, #F7F3FD 58%, #EDE5FA 100%)",
        border: "1.5px solid #D7CAF2",
        boxShadow:
          "inset 0 2px 4px rgba(255,255,255,0.95), inset 0 -3px 6px rgba(126,106,224,0.16)",
      }}
    >
      {pips.map(([x, y], idx) => (
        <span
          key={idx}
          className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            left: `${x}%`,
            top: `${y}%`,
            width: pipSize,
            height: pipSize,
            background:
              face === 1
                ? "radial-gradient(circle at 35% 32%, #F6AAC6 0%, #EC89B0 55%, #C85A8C 100%)"
                : "radial-gradient(circle at 35% 32%, #9B88EC 0%, #7E6AE0 55%, #321652 100%)",
            boxShadow:
              "inset 0 1px 2px rgba(50,22,82,0.35), 0 1px 1px rgba(255,255,255,0.8)",
          }}
        />
      ))}
    </div>
  );
}

export function Spinning3DDice({
  value,
  rolling,
  rollCount = 0,
  size = 56,
  onClick,
  disabled = false,
  showImpactBurst = false,
  className,
}: Spinning3DDiceProps) {
  const reducedMotion = useReducedMotion();
  const safeValue = Math.max(1, Math.min(6, Math.round(value || 1)));
  const half = size / 2;
  const [targetX, targetY] = FACE_TARGET_ROTATIONS[safeValue];

  // Always add full 360deg multiples so each roll visibly tumbles even if the
  // rolled number equals the previous value, while landing on the exact face.
  const spinCycles = Math.max(0, rollCount);
  const finalRotateX = reducedMotion ? targetX : spinCycles * 720 + targetX;
  const finalRotateY = reducedMotion ? targetY : spinCycles * 720 + targetY;

  const cube = (
    <div
      className="relative flex items-center justify-center"
      style={{
        width: size,
        height: size + 10,
        perspective: Math.max(320, size * 6),
      }}
    >
      {/* Ground elliptical shadow synchronized with airborne jump arc */}
      <motion.div
        aria-hidden="true"
        animate={
          rolling && !reducedMotion
            ? {
                scaleX: [1, 0.56, 1.08, 0.88, 1],
                scaleY: [1, 0.56, 1.08, 0.88, 1],
                opacity: [0.35, 0.14, 0.44, 0.28, 0.35],
              }
            : { scaleX: 1, scaleY: 1, opacity: 0.34 }
        }
        transition={{ duration: 0.9, ease: [0.18, 0.88, 0.24, 1] }}
        className="pointer-events-none absolute bottom-0 rounded-full"
        style={{
          width: size * 0.86,
          height: Math.max(8, size * 0.2),
          background:
            "radial-gradient(closest-side, rgba(50,22,82,0.52), rgba(126,106,224,0.16) 65%, transparent 100%)",
        }}
      />

      {/* Lavender–pink impact burst ring when landing */}
      {showImpactBurst && !reducedMotion && (
        <motion.div
          key={`burst-${spinCycles}`}
          aria-hidden="true"
          initial={{ scale: 0.45, opacity: 0.9 }}
          animate={{ scale: 1.9, opacity: 0 }}
          transition={{ duration: 0.7, delay: rolling ? 0.6 : 0, ease: "easeOut" }}
          className="pointer-events-none absolute rounded-full border-2 border-[#EC89B0]"
          style={{ width: size, height: size, top: 0 }}
        />
      )}

      {/* Airborne vertical bounce wrapper */}
      <motion.div
        animate={
          rolling && !reducedMotion
            ? {
                y: [0, -Math.round(size * 0.52), 3, -Math.round(size * 0.12), 0],
                scale: [1, 1.16, 0.94, 1.04, 1],
              }
            : { y: 0, scale: 1 }
        }
        transition={{ duration: 0.9, ease: [0.18, 0.88, 0.24, 1] }}
        style={{ width: size, height: size }}
      >
        {/* 3D Cube */}
        <motion.div
          animate={{
            rotateX: finalRotateX,
            rotateY: finalRotateY,
            rotateZ: rolling && !reducedMotion ? [0, 26, -18, 8, 0] : 0,
          }}
          transition={
            reducedMotion
              ? { duration: 0.15 }
              : {
                  rotateX: { duration: 0.9, ease: [0.18, 0.88, 0.24, 1] },
                  rotateY: { duration: 0.9, ease: [0.18, 0.88, 0.24, 1] },
                  rotateZ: { duration: 0.9, ease: "easeInOut" },
                }
          }
          style={{
            width: size,
            height: size,
            position: "relative",
            transformStyle: "preserve-3d",
          }}
        >
          <DiceFace face={1} size={size} transform={`translateZ(${half}px)`} />
          <DiceFace face={2} size={size} transform={`rotateY(90deg) translateZ(${half}px)`} />
          <DiceFace face={3} size={size} transform={`rotateX(90deg) translateZ(${half}px)`} />
          <DiceFace face={4} size={size} transform={`rotateX(-90deg) translateZ(${half}px)`} />
          <DiceFace face={5} size={size} transform={`rotateY(-90deg) translateZ(${half}px)`} />
          <DiceFace face={6} size={size} transform={`rotateY(180deg) translateZ(${half}px)`} />
        </motion.div>
      </motion.div>
    </div>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled || rolling}
        aria-label={`Lempar dadu 3D (angka saat ini ${safeValue})`}
        className={cn(
          "group relative inline-flex items-center justify-center rounded-2xl p-1 transition-transform hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-75 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7E6AE0]",
          className
        )}
      >
        {cube}
      </button>
    );
  }

  return <div className={cn("inline-flex items-center justify-center", className)}>{cube}</div>;
}
