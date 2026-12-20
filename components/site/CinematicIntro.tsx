"use client";

import { useEffect, useState } from "react";
import { Emblem } from "@/components/Logo";

export function CinematicIntro() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seen = false;
    try {
      seen = window.sessionStorage.getItem("ydf_intro_seen") === "1";
    } catch {
      seen = false;
    }
    if (reduced || seen) return;
    setShow(true);
    const timer = window.setTimeout(() => {
      try {
        window.sessionStorage.setItem("ydf_intro_seen", "1");
      } catch {
        // Ignore storage restrictions.
      }
      setShow(false);
    }, 2300);
    return () => window.clearTimeout(timer);
  }, []);

  if (!show) return null;

  const dismiss = () => {
    try {
      window.sessionStorage.setItem("ydf_intro_seen", "1");
    } catch {
      // Ignore storage restrictions.
    }
    setShow(false);
  };

  return (
    <div className="cinematic-intro" onClick={dismiss} role="presentation" aria-hidden="true">
      <Emblem size={156} idPrefix="intro" />
      <div className="intro-word">YASHWANTH</div>
      <div className="intro-sub">Dry Fruits &amp; Spices</div>
      <div className="intro-line" />
    </div>
  );
}
