
"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export default function LiveClock() {
  const [time, setTime] = useState("--:--:--");

  useEffect(() => {
    const formatter = new Intl.DateTimeFormat("en-GB", {
      timeZone: "America/Toronto",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });

    const updateTime = () => {
      setTime(formatter.format(new Date()));
    };

    updateTime();

    const interval = setInterval(updateTime, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 1,
        delay: 0.8,
        ease: "easeOut",
      }}
      className="flex select-none flex-col items-center gap-1.5 text-[#D8C5AE]"
    >
      <div className="flex items-center gap-2 font-mono text-[11px] font-medium tabular-nums tracking-[0.08em]">
        <span className="opacity-50">[</span>
        <span>{time}</span>
        <span className="opacity-50">]</span>
      </div>

      <span className="text-[8px] uppercase tracking-[0.22em] opacity-60">
        Toronto, CA
      </span>
    </motion.div>
  );
}
