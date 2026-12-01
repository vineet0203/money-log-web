import Link from "next/link";
import type { ReactNode } from "react";

interface BrandLinkProps {
  children?: ReactNode;
  className?: string;
}

export function BrandLink({ children = "moneylog", className = "" }: BrandLinkProps) {
  return (
    <Link
      href="/"
      className={`font-semibold text-brand-green underline decoration-1 underline-offset-2 transition-colors hover:text-brand-green-dark ${className}`.trim()}
    >
      {children}
    </Link>
  );
}
