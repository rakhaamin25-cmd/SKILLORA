"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn, getInitials } from "@/lib/utils";

export function Progress({
  value,
  className,
  barClassName,
}: {
  value: number;
  className?: string;
  barClassName?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      className={cn("h-2.5 w-full overflow-hidden rounded-full bg-[#EFEAF9]", className)}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={cn(
          "h-full rounded-full bg-gradient-to-r from-[#8B7BEA] via-[#B984E3] to-[#F28AB2] transition-all duration-500 ease-out",
          barClassName
        )}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

export function Avatar({
  name,
  className,
  color,
}: {
  name: string;
  className?: string;
  color?: string;
}) {
  return (
    <div
      className={cn(
        "flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#7E6AE0] to-[#EC89B0] text-xs font-bold text-white shadow-sm",
        className
      )}
      style={color ? { background: color } : undefined}
    >
      {getInitials(name || "U")}
    </div>
  );
}

export function Switch({
  checked,
  onCheckedChange,
  disabled,
}: {
  checked: boolean;
  onCheckedChange: (val: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7E6AE0]",
        checked ? "bg-[#7E6AE0]" : "bg-[#D9D0EA]",
        disabled && "opacity-50 cursor-not-allowed"
      )}
    >
      <span
        className={cn(
          "inline-block h-4.5 w-4.5 rounded-full bg-white shadow transition-transform",
          checked ? "translate-x-5.5" : "translate-x-1"
        )}
      />
    </button>
  );
}

export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  maxWidth = "max-w-lg",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-[#2E1A4D]/45 backdrop-blur-xs"
        onClick={() => onOpenChange(false)}
      />
      <div
        className={cn(
          "relative z-10 w-full rounded-2xl border border-[#E2DAF4] bg-white p-6 shadow-2xl max-h-[90vh] overflow-y-auto",
          maxWidth
        )}
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h2 className="font-heading text-xl font-bold text-[#2E1A4D]">{title}</h2>
            {description && (
              <p className="mt-1 text-sm text-[#6C5D85]">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="rounded-lg p-1.5 text-[#6C5D85] hover:bg-[#EFEAF9] hover:text-[#321652] cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#D8CDF0] bg-[#FAF7FF] px-6 py-12 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EFEAF9] text-[#7E6AE0]">
        {icon}
      </div>
      <h3 className="font-heading text-base font-bold text-[#2E1A4D]">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-[#6C5D85]">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
