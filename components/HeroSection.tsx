"use client";

import { useState, useEffect } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { motion } from "framer-motion";
import TypewriterText from "./TypewriterText"; // <-- MAKE SURE THIS PATH IS CORRECT FOR YOUR APP

export default function HeroSection() {
  const [heroData, setHeroData] = useState({ name: "", skills: [] as string[] });
  const [loading, setLoading] = useState(true);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    const fetchHero = async () => {
      const { data } = await supabase.from("about_me").select("name, hero_subtitle").eq("id", 1).maybeSingle();
      
      if (data) {
        // This splits your admin input "Skill 1 | Skill 2" into an array ["Skill 1", "Skill 2"]
        const skillsArray = data.hero_subtitle 
          ? data.hero_subtitle.split('|').map((s: string) => s.trim())
          : ["Software Engineer", "Flutter & Firebase"];

        setHeroData({ 
          name: data.name || "Fakhare Arjumand", 
          skills: skillsArray 
        });
      }
      setLoading(false);
    };
    
    fetchHero();
  }, []);

  // Prevents the text from flashing empty before the DB loads
  if (loading) return <section className="min-h-screen w-full"></section>;

  return (
    <section className="min-h-screen w-full flex flex-col items-center justify-center p-4 sm:p-6 md:p-12 z-10 text-center pointer-events-none pt-20">
      <div className="w-full max-w-[1600px] space-y-4 sm:space-y-6 md:space-y-8 mt-[5vh] sm:mt-[10vh] flex flex-col items-center px-4">
        
        <h1 className="text-[clamp(2.5rem,8vw,10rem)] font-bold tracking-tighter text-white leading-tight drop-shadow-2xl pb-2 sm:pb-4 flex justify-center w-full whitespace-nowrap">
          <TypewriterText text={heroData.name} />
        </h1>
        
        <motion.p 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          transition={{ delay: 2.0, duration: 1 }} 
          className="text-[10px] sm:text-sm md:text-lg 2xl:text-2xl font-mono text-gray-500 tracking-widest uppercase flex flex-wrap justify-center gap-x-2 gap-y-1 sm:gap-4 px-2"
        >
          {heroData.skills.map((skill, index) => (
            <span key={index}>
              <span>{skill}</span>
              {index < heroData.skills.length - 1 && <span className="hidden sm:inline ml-2 sm:ml-4">•</span>}
            </span>
          ))}
        </motion.p>
      </div>
    </section>
  );
}