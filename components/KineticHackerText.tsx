"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+";

function HackerLetter({ char, index }: { char: string; index: number }) {
  const [displayChar, setDisplayChar] = useState(char);

  useEffect(() => {
    // Skip spaces and punctuation so the layout doesn't break
    if (char === " " || char === ".") return; 
    
    let iterations = 0;
    // Stagger the time it takes for each letter to "decrypt" from left to right
    const maxIterations = 10 + index * 3; 
    
    const interval = setInterval(() => {
      if (iterations >= maxIterations) {
        setDisplayChar(char);
        clearInterval(interval);
      } else {
        setDisplayChar(chars[Math.floor(Math.random() * chars.length)]);
        iterations++;
      }
    }, 40); // Speed of the matrix scramble

    return () => clearInterval(interval);
  }, [char, index]);

  return (
    <motion.span
      initial={{ y: "150%", opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{
        type: "spring",
        damping: 15,
        stiffness: 250,
        delay: index * 0.05, // The kinetic stagger effect
      }}
      className="inline-block"
    >
      {displayChar === " " ? "\u00A0" : displayChar}
    </motion.span>
  );
}

export default function KineticHackerText({ text, className }: { text: string; className?: string }) {
  return (
    <span className={`inline-flex flex-wrap overflow-hidden ${className}`}>
      {text.split("").map((char, index) => (
        <HackerLetter key={index} char={char} index={index} />
      ))}
    </span>
  );
}