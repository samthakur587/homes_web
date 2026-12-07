"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";

export default function Template({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const seen = useRef(false);
  const [curtain, setCurtain] = useState<string | null>(null);

  useEffect(() => {
    if (!seen.current) {
      seen.current = true;
      return;
    }
    const id = window.setTimeout(() => setCurtain(pathname), 0);
    return () => window.clearTimeout(id);
  }, [pathname]);

  return (
    <>
      {curtain ? (
        <motion.div
          key={curtain}
          aria-hidden
          className="pointer-events-none fixed inset-0 z-[65] bg-bone"
          initial={{ clipPath: "inset(0 0 0 0)" }}
          animate={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 0.9, ease: [0.77, 0, 0.18, 1] }}
          onAnimationComplete={() => setCurtain(null)}
        />
      ) : null}
      {children}
    </>
  );
}
