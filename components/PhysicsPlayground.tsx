"use client";

import { useRef } from "react";
import { motion } from "framer-motion";

export default function PhysicsPlayground() {
  const constraintsRef = useRef(null);

  return (
    <div className="w-full mt-24 flex flex-col items-center z-10 relative">
      <div className="text-center mb-8">
        <h3 className="text-2xl font-bold text-white tracking-tight mb-2">UI Physics Sandbox</h3>
        <p className="text-gray-500 text-sm font-light">Grab, drag, and throw the vectors to test collision state.</p>
      </div>
      
      <motion.div 
        ref={constraintsRef} 
        className="w-full max-w-4xl h-[400px] rounded-3xl border border-white/10 bg-white/5 relative overflow-hidden interactive"
      >
        <motion.div drag dragConstraints={constraintsRef} dragElastic={0.2}
          className="absolute top-1/4 left-1/4 w-24 h-24 bg-gradient-to-tr from-blue-600 to-indigo-400 rounded-2xl shadow-2xl cursor-grab active:cursor-grabbing backdrop-blur-md mix-blend-screen"
        />
        <motion.div drag dragConstraints={constraintsRef} dragElastic={0.2}
          className="absolute top-1/2 left-1/2 w-32 h-32 bg-gradient-to-tr from-purple-600 to-pink-400 rounded-full shadow-2xl cursor-grab active:cursor-grabbing backdrop-blur-md mix-blend-screen"
        />
        <motion.div drag dragConstraints={constraintsRef} dragElastic={0.2}
          className="absolute top-1/3 left-2/3 w-20 h-20 bg-gradient-to-tr from-emerald-500 to-teal-300 rounded-xl rotate-45 shadow-2xl cursor-grab active:cursor-grabbing backdrop-blur-md mix-blend-screen"
        />
      </motion.div>
    </div>
  );
}