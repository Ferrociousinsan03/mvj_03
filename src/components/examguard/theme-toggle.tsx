import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

/** Inline script for <head>: applies the saved or system theme before first paint. */
export const themeInitScript = `(function(){try{var t=localStorage.getItem('gp-theme');if(!t)t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';if(t==='dark')document.documentElement.classList.add('dark')}catch(e){}})()`;

export function ThemeToggle({ className = "icon-button" }: { className?: string }) {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);
  function toggle() {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("gp-theme", next ? "dark" : "light");
    } catch {
      /* storage unavailable */
    }
    setDark(next);
  }
  return (
    <button
      type="button"
      className={`${className} theme-toggle`}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={toggle}
    >
      {dark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
