/** @format */

"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface CartaoSpotlightProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

/**
 * Cartão interativo com brilho radial que acompanha suavemente o cursor do rato
 * e elevação elástica ao passar o ponteiro.
 */
export function CartaoSpotlight({
  children,
  className,
  ...props
}: CartaoSpotlightProps) {
  const ref = React.useRef<HTMLDivElement>(null);

  function aoMover(e: React.MouseEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  }

  return (
    <div
      ref={ref}
      onMouseMove={aoMover}
      className={cn("tm-spotlight tm-interativo", className)}
      {...props}
    >
      {children}
    </div>
  );
}
