
import type { ButtonHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "outline";
};

const variants = {
  primary: "bg-navy text-white",
  outline: "border border-field bg-transparent text-navy",
};

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      className={`flex h-[54px] w-full items-center justify-center gap-3 rounded-full text-base font-bold transition-opacity hover:opacity-90 disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    />
  );
}