import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ComponentProps } from "react";

type Variant = "primary" | "secondary" | "accent" | "onDark";

const base =
  "group inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 py-3 text-base font-semibold transition-all duration-200 active:scale-[0.98]";

const variants: Record<Variant, string> = {
  primary:
    "bg-aqua-700 text-white shadow-soft hover:bg-ink-900 hover:shadow-lift",
  secondary: "border border-ink-200 bg-white text-ink-900 hover:border-ink-900",
  accent: "bg-aqua-700 text-white shadow-soft hover:bg-ink-900",
  onDark: "bg-white text-ink-900 hover:bg-aqua-100",
};

export function buttonClass(variant: Variant = "primary", className = "") {
  return `${base} ${variants[variant]} ${className}`.trim();
}

type Props = Omit<ComponentProps<typeof Link>, "className"> & {
  variant?: Variant;
  className?: string;
  arrow?: boolean;
};

export function ButtonLink({
  variant,
  className,
  arrow = false,
  children,
  ...props
}: Props) {
  return (
    <Link className={buttonClass(variant, className)} {...props}>
      {children}
      {arrow && (
        <ArrowRight
          aria-hidden="true"
          className="size-4 transition-transform duration-200 group-hover:translate-x-1"
        />
      )}
    </Link>
  );
}
