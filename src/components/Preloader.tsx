import { useEffect, useState } from "react";
import logoWhite from "@/assets/gravitas-logo-white.svg";

/**
 * Full-screen luxury preloader shown on first paint.
 * Blueprint-style aesthetic matching the Gravitas UI mock:
 * centered logo, black loading bar, and a subtle status line.
 */
export function Preloader({ duration = 1600 }: { duration?: number }) {
  const [visible, setVisible] = useState(true);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const leaveAt = duration - 400;
    const t1 = setTimeout(() => setLeaving(true), leaveAt);
    const t2 = setTimeout(() => setVisible(false), duration);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [duration]);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background transition-opacity duration-500 ${
        leaving ? "opacity-0" : "opacity-100"
      }`}
      style={{
        background:
          "radial-gradient(ellipse at 50% 40%, oklch(0.28 0.04 168 / 0.35), oklch(0.19 0.03 258) 70%)",
      }}
    >
      <div className="flex w-full max-w-md flex-col items-center px-8">
        <img
          src={logoWhite}
          alt="Gravitas Industries"
          className="w-64 opacity-95"
          draggable={false}
        />

        <div className="mt-14 h-[3px] w-56 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-1/4 rounded-full bg-black animate-loader" />
        </div>

        <p className="mt-8 font-display text-xs font-semibold uppercase tracking-[0.35em] text-foreground/85">
          Loading your experience…
        </p>
      </div>
    </div>
  );
}
