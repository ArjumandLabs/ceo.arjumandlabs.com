"use client";
import { motion } from "framer-motion";

export default function SkillBadge({ name }: { name: string }) {
  return (
    <motion.div 
      whileHover={{ scale: 1.1, rotate: 2 }}
      className="px-4 py-2 rounded-full border border-white/10 bg-white/5 text-white text-sm cursor-crosshair hover:border-accent transition-colors"
    >
      {name}
    </motion.div>
  );
}