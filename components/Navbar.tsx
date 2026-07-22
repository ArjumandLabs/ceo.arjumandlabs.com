"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Download } from "lucide-react";
import Magnetic from "./Magnetic";
import { createBrowserClient } from "@supabase/ssr";

export default function Navbar() {
  const [navData, setNavData] = useState({
    text: "FakhareArjumand.",
    resumeUrl: "/FakhareArjuamnd_+60132749719.pdf"
  });

  useEffect(() => {
    const fetchNavData = async () => {
      const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      );

      const { data } = await supabase
        .from("global_settings")
        .select("navbar_text, resume_url")
        .eq("id", 1)
        .single();

      if (data) {
        setNavData({
          text: data.navbar_text || "FakhareArjumand.",
          resumeUrl: data.resume_url || "/FakhareArjuamnd_+60132749719.pdf"
        });
      }
    };

    fetchNavData();
  }, []);

  return (
    <motion.nav 
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-0 left-0 w-full z-50 flex items-center justify-between px-6 py-4 md:px-12 md:py-6 bg-[#050505]/50 backdrop-blur-xl border-b border-white/5"
    >
      <div className="text-white font-bold tracking-tighter text-xl cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
        {navData.text}
      </div>
      
      {/* Desktop Links */}
      <div className="hidden md:flex items-center gap-8 text-sm text-gray-400 font-light">
        <a href="#works" className="hover:text-white transition-colors interactive">Works</a>
        <a href="#about" className="hover:text-white transition-colors interactive">The Architect</a>
        <a href="#certificates" className="hover:text-white transition-colors interactive">Certifications</a>
        <a href="#contact" className="hover:text-white transition-colors interactive">Contact</a>
      </div>

      <Magnetic>
        <a 
          href={navData.resumeUrl} 
          download
          className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 hover:bg-white text-white hover:text-black border border-white/20 transition-all duration-300 font-medium text-sm interactive group"
        >
          <Download size={16} className="group-hover:-translate-y-1 transition-transform" />
          <span className="hidden sm:inline">Download CV</span>
          <span className="sm:hidden">CV</span>
        </a>
      </Magnetic>
    </motion.nav>
  );
}