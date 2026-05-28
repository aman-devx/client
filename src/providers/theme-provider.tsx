"use client";

import { ReactNode, useEffect } from "react";

/** Application uses professional light mode only. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    document.documentElement.classList.remove("dark");
    document.documentElement.style.colorScheme = "light";
  }, []);

  return <>{children}</>;
}
