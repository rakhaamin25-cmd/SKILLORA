import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7E6AE0] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-gradient-to-r from-[#7E6AE0] via-[#9175E2] to-[#C681CF] text-white shadow-[0_8px_20px_-6px_rgba(126,106,224,0.48)] hover:-translate-y-[1px] hover:brightness-105",
        deep: "bg-[#321652] text-white shadow-sm hover:-translate-y-[1px] hover:bg-[#260F40]",
        secondary:
          "bg-[#EFEAF9] text-[#321652] hover:bg-[#E4DCF6]",
        outline:
          "border border-[#DCD2F2] bg-white text-[#2E1A4D] hover:-translate-y-[1px] hover:bg-[#F5F1FC] hover:border-[#A799EB]",
        ghost:
          "text-[#4E387E] hover:bg-[#EFEAF9]/80",
        success:
          "bg-[#2FA884] text-white shadow-sm hover:bg-[#248A6C]",
        warning:
          "bg-[#E5A13B] text-white shadow-sm hover:bg-[#CE8E2D]",
        destructive:
          "bg-[#DC5473] text-white shadow-sm hover:bg-[#C3405E]",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8.5 rounded-lg px-3 text-xs",
        lg: "h-12 rounded-xl px-6 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
);
Button.displayName = "Button";

export { Button, buttonVariants };
