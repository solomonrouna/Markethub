import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps } from "react";

const base =
  "flex h-[54px] w-full items-center justify-center gap-3 rounded-full text-base font-bold transition-opacity hover:opacity-90";

const variants = {
  primary: "bg-navy text-white",
  outline: "border border-field bg-transparent text-navy",
};

type Variant = keyof typeof variants;

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
};

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      className={`${base} disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    />
  );
}

type ButtonLinkProps = ComponentProps<typeof Link> & {
  variant?: Variant;
};

export function ButtonLink({
  variant = "primary",
  className = "",
  ...props
}: ButtonLinkProps) {
  return (
    <Link className={`${base} ${variants[variant]} ${className}`} {...props} />
  );
}