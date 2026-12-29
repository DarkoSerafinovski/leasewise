"use client";

import { useEffect, useRef } from "react";

const DURATION_MS = 500;

interface AnimatedNumberProps {
  /** `null` dok obračun ne stigne. */
  value: number | null;
  format: (value: number) => string;
}

/** Broj koji se odbroji do nove vrednosti; bez animacije ako korisnik ne želi pokret. */
export function AnimatedNumber({ value, format }: AnimatedNumberProps) {
  const elementRef = useRef<HTMLSpanElement>(null);
  const shownRef = useRef(0);

  useEffect(() => {
    const element = elementRef.current;
    if (!element || value === null) return;

    const from = shownRef.current;
    const show = (next: number) => {
      shownRef.current = next;
      element.textContent = format(next);
    };
    if (
      from === value ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      show(value);
      return;
    }

    const start = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const progress = Math.min(Math.max((now - start) / DURATION_MS, 0), 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      show(progress === 1 ? value : from + (value - from) * eased);
      if (progress < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [value, format]);

  // Tekst menja samo efekat, pa React ovde nema svoj sadržaj za ažuriranje.
  return <span ref={elementRef} suppressHydrationWarning />;
}
