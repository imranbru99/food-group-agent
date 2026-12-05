"use client";

import { useEffect, useState } from "react";
import { btnGhost } from "@/components/styles";

const KEY = "emptyplate-theme";

export function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark" | "unknown">("unknown");

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    setTheme(current);
  }, []);

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem(KEY, next);
    setTheme(next);
  }

  const label = theme === "dark" ? "Light" : "Dark";

  return (
    <button type="button" className={btnGhost} onClick={toggle} aria-pressed={theme === "dark"}>
      {label}
    </button>
  );
}
