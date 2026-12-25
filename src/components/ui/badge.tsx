import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default: "bg-[#EFEAF9] text-[#4B3182]",
        purple: "bg-gradient-to-r from-[#7E6AE0] to-[#EC89B0] text-white",
        pink: "bg-[#FDECF3] text-[#B4426D]",
        success: "bg-[#E8F7F2] text-[#1D7A5E]",
        warning: "bg-[#FFF5E4] text-[#A4670F]",
        danger: "bg-[#FDECF0] text-[#AE3150]",
        neutral: "bg-[#F4F1FA] text-[#60527C]",
        outline: "border border-[#DCD2F2] text-[#4B3182] bg-white",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}
