"use client";

import { useState, type ReactNode, type MouseEvent } from "react";
import Link from "next/link";

interface SpotlightCardProps {
  href: string;
  children: ReactNode;
}

export function SpotlightCard({ href, children }: SpotlightCardProps) {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);

  function handleMouseMove(e: MouseEvent<HTMLAnchorElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  }

  return (
    <Link
      href={href}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-fd-border bg-fd-card/75 p-6 transition duration-200 hover:-translate-y-0.5 hover:border-fd-primary/50 hover:bg-fd-card hover:shadow-md"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-px rounded-2xl transition-opacity duration-300"
        style={{
          opacity: hovered ? 1 : 0,
          background: `radial-gradient(280px circle at ${pos.x}px ${pos.y}px, color-mix(in oklab, var(--color-fd-primary) 16%, transparent), transparent 70%)`,
        }}
      />
      <div className="relative z-10 flex flex-1 flex-col">{children}</div>
    </Link>
  );
}
