import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => (
    <input
      type={type}
      ref={ref}
      className={cn(
        "flex h-10 w-full rounded-xl border border-[#DCD2F2] bg-white px-3.5 py-2 text-sm text-[#2E1A4D] placeholder:text-[#968CB0] transition-colors focus:border-[#7E6AE0] focus:outline-none focus:ring-2 focus:ring-[#7E6AE0]/20 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "flex min-h-[96px] w-full rounded-xl border border-[#DCD2F2] bg-white px-3.5 py-2.5 text-sm text-[#2E1A4D] placeholder:text-[#968CB0] transition-colors focus:border-[#7E6AE0] focus:outline-none focus:ring-2 focus:ring-[#7E6AE0]/20 disabled:cursor-not-allowed disabled:opacity-50",
      className
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      "flex h-10 w-full rounded-xl border border-[#DCD2F2] bg-white px-3.5 py-2 text-sm text-[#2E1A4D] transition-colors focus:border-[#7E6AE0] focus:outline-none focus:ring-2 focus:ring-[#7E6AE0]/20 disabled:cursor-not-allowed disabled:opacity-50",
      className
    )}
    {...props}
  >
    {children}
  </select>
));
Select.displayName = "Select";

export const Label = React.forwardRef<
  HTMLLabelElement,
  React.LabelHTMLAttributes<HTMLLabelElement>
>(({ className, ...props }, ref) => (
  <label
    ref={ref}
    className={cn("text-sm font-semibold text-[#2E2547] leading-none", className)}
    {...props}
  />
));
Label.displayName = "Label";
