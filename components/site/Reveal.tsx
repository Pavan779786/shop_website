"use client";

import { useEffect, useRef, useState } from "react";

type RevealProps = {
  children: React.ReactNode;
  className?: string;
  delay?: 0 | 1 | 2 | 3 | 4;
  as?: "div" | "section" | "article" | "li";
};

export function Reveal({ children, className = "", delay = 0, as = "div" }: RevealProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const classes = `reveal ${visible ? "is-visible" : ""} ${delay ? `delay-${delay}` : ""} ${className}`;
  if (as === "section") {
    return (
      <section ref={ref as unknown as React.Ref<HTMLElement>} className={classes}>
        {children}
      </section>
    );
  }
  if (as === "article") {
    return (
      <article ref={ref as unknown as React.Ref<HTMLElement>} className={classes}>
        {children}
      </article>
    );
  }
  if (as === "li") {
    return (
      <li ref={ref as unknown as React.Ref<HTMLLIElement>} className={classes}>
        {children}
      </li>
    );
  }
  return (
    <div ref={ref as unknown as React.Ref<HTMLDivElement>} className={classes}>
      {children}
    </div>
  );
}
