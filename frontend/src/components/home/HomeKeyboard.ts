"use client";

import { useEffect } from "react";

export default function HomeKeyboard() {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (
        !event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.repeat ||
        event.defaultPrevented
      ) {
        return;
      }

      const target = event.target;

      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          target.closest("input, textarea, select, [role='dialog']"))
      ) {
        return;
      }

      const shortcuts: Record<string, string> = {
        Digit1: "home-browse",
        Digit2: "home-kiko",
        Digit3: "home-trending",
      };

      const id = shortcuts[event.code];
      if (!id) return;

      const element = document.getElementById(id);
      if (!element) return;

      event.preventDefault();
      element.focus();
      element.scrollIntoView({ block: "nearest" });
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return null;
}