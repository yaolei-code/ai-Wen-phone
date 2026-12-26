"use client";

import { useEffect } from "react";

/** Android keyboards can resize only the visual viewport, leaving CSS lvh unchanged. */
export function AndroidViewport() {
  useEffect(() => {
    if (!/Android/i.test(navigator.userAgent)) return;

    const root = document.documentElement;
    const mobile = window.matchMedia("(max-width: 500px) and (hover: none) and (pointer: coarse)");
    const viewport = window.visualViewport;
    let frame = 0;

    const update = () => {
      frame = 0;
      if (!mobile.matches) {
        delete root.dataset.androidViewport;
        root.style.removeProperty("--mobile-viewport-height");
        return;
      }
      // Keep the shell and its bottom controls inside the currently visible area.
      // Pinch zoom must not resize the application around the magnified viewport.
      if (viewport && Math.abs(viewport.scale - 1) > 0.01) return;
      const height = viewport?.height ?? window.innerHeight;
      if (height <= 0) return;
      root.dataset.androidViewport = "true";
      root.style.setProperty("--mobile-viewport-height", `${Math.floor(height)}px`);
    };
    const schedule = () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("resize", schedule);
    window.addEventListener("pageshow", schedule);
    viewport?.addEventListener("resize", schedule);
    viewport?.addEventListener("scroll", schedule);
    mobile.addEventListener("change", schedule);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("pageshow", schedule);
      viewport?.removeEventListener("resize", schedule);
      viewport?.removeEventListener("scroll", schedule);
      mobile.removeEventListener("change", schedule);
      delete root.dataset.androidViewport;
      root.style.removeProperty("--mobile-viewport-height");
    };
  }, []);

  return null;
}
