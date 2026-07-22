"use client";

import { useState, useRef, useEffect, useLayoutEffect } from "react";

export default function Terminal() {
  const [history, setHistory] = useState([
    { type: "output", text: "Arjumand OS v3.0 initialized." },
    { type: "output", text: "Type 'help' to view available commands." }
  ]);
  const [input, setInput] = useState("");
  const [godMode, setGodMode] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history]);

  const handleCommand = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      const cmd = input.trim().toLowerCase();
      const newHistory = [...history, { type: "input", text: `guest@arjumand-labs:~$ ${input}` }];
      
      switch (cmd) {
        case "help":
          newHistory.push({ type: "output", text: "Commands: aboutme, team, skills, projects, clear, sudo override" });
          break;
        case "aboutme":
          newHistory.push({ type: "output", text: "Fakhare Arjumand. Lead Architect & Founder of Arjumand Labs." });
          newHistory.push({ type: "output", text: "I engineer premium digital experiences from Kuala Lumpur." });
          break;
        case "team":
          newHistory.push({ type: "output", text: "Arjumand Labs operates as an elite, tight-knit 1-person engineering squad." });
          newHistory.push({ type: "output", text: "We take complex logic and turn it into pristine software." });
          break;
        case "skills":
          newHistory.push({ type: "output", text: "--- CORE ARCHITECTURE ---" });
          newHistory.push({ type: "output", text: "Mobile: Flutter, Dart, Firebase Auth/Firestore" });
          newHistory.push({ type: "output", text: "Web: Next.js, React, Supabase, Tailwind, TypeScript" });
          newHistory.push({ type: "output", text: "Design: Figma, Vector Layouts, Brand Identity, Video Editing" });
          break;
        case "projects":
          newHistory.push({ type: "output", text: "Loading core architectures: ZYSOF ERP, DCA-RMS, RadiusApp, TM Traders,..." });
          break;
        case "sudo override":
          setGodMode(true);
          newHistory.push({ type: "error", text: "INITIALIZING OVERRIDE... MAINFRAME ACCESSED." });
          break;
        case "clear":
          setHistory([]);
          setInput("");
          setGodMode(false);
          return;
        case "":
          break;
        default:
          newHistory.push({ type: "error", text: `Command not found: ${cmd}` });
      }
      setHistory(newHistory);
      setInput("");
    }
  };

  return (
    <div className={`w-full h-64 rounded-xl border p-4 font-mono text-sm flex flex-col shadow-2xl transition-colors duration-500 ${godMode ? 'bg-green-950/40 border-green-500/50' : 'bg-[#0a0a0a] border-white/10'}`}>
      <div className="flex gap-2 mb-4 pb-2 border-b border-white/10">
        <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
        <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
        <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
      </div>
      
      <div ref={scrollRef} className="flex-1 overflow-y-auto flex flex-col gap-2 text-left scroll-smooth">
        {history.map((line, i) => (
          <div key={i} className={`${line.type === "error" ? (godMode ? "text-green-400 font-bold" : "text-red-400") : line.type === "input" ? "text-white" : "text-gray-400"}`}>
            {line.text}
          </div>
        ))}
        <div className="flex items-center text-white">
          <span className={`${godMode ? "text-green-500" : "text-blue-400"} mr-2`}>
            {godMode ? "ROOT@arjumand-labs:~#" : "guest@arjumand-labs:~$"}
          </span>
          <input 
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleCommand}
            className="flex-1 bg-transparent outline-none border-none text-white caret-green-500"
            autoComplete="off"
            spellCheck="false"
          />
        </div>
      </div>
    </div>
  );
}