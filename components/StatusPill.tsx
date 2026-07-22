
"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";

export default function StatusPill() {
  const [time, setTime] = useState("");

  useEffect(() => {
    const updateClock = () => {
      // Forces the clock to show Kuala Lumpur time specifically
      const klTime = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Kuala_Lumpur",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      }).format(new Date());
      setTime(klTime);
    };
    
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  // Avoid hydration mismatch by waiting for the first client render
  if (!time) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1.5, duration: 0.8 }}
      className="fixed bottom-6 right-6 z-40 flex items-center gap-3 px-4 py-2 rounded-full border border-white/10 bg-black/40 backdrop-blur-md text-xs font-mono text-gray-300 shadow-2xl interactive hidden md:flex"
    >
      <div className="relative flex h-2 w-2">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
        <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
      </div>
      System Online <span className="text-gray-600">|</span> MYT: {time}
    </motion.div>
  );
}