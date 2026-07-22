"use client";

import { useState, useEffect } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { User, Loader2 } from "lucide-react";

export default function AboutSection() {
  const [aboutData, setAboutData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    const fetchAbout = async () => {
      const { data } = await supabase.from("about_me").select("*").eq("id", 1).maybeSingle();
      if (data) setAboutData(data);
      setLoading(false);
    };
    
    fetchAbout();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] text-gray-500 gap-3">
        <Loader2 className="animate-spin" size={24} />
        <span className="font-mono text-sm uppercase tracking-widest">Syncing Identity...</span>
      </div>
    );
  }
  
  if (!aboutData) return <div className="text-gray-500 font-light">Identity matrix not initialized.</div>;

  return (
    <div className="flex flex-col md:flex-row gap-10 md:gap-16 items-center md:items-start w-full">
      
      {/* Dynamic Avatar */}
      <div className="w-48 h-48 md:w-64 md:h-64 shrink-0 rounded-full border border-white/10 overflow-hidden bg-[#050505] relative group shadow-2xl">
        {aboutData.profile_image_url ? (
          <img 
            src={aboutData.profile_image_url} 
            alt={aboutData.name} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <User className="text-white/20 w-24 h-24" />
          </div>
        )}
      </div>

      {/* Dynamic Bio & Tech Stack */}
      <div className="flex flex-col flex-1 space-y-6 text-center md:text-left">
        <div>
          <h3 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">{aboutData.name}</h3>
          <p className="text-gray-500 font-mono text-sm mt-2 uppercase tracking-widest">{aboutData.role}</p>
        </div>
        
        <p className="text-gray-400 leading-relaxed text-base sm:text-lg font-light max-w-2xl">
          {aboutData.bio}
        </p>

        <div className="pt-6 border-t border-white/5">
          <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest mb-4">Active Tech Stack</p>
          <div className="flex flex-wrap gap-2 justify-center md:justify-start">
            {aboutData.tech_stack?.map((tech: string, index: number) => (
              <span 
                key={index} 
                className="px-4 py-2 text-xs rounded-xl border border-white/10 text-gray-300 bg-white/5 hover:bg-white/10 hover:border-white/30 transition-all font-medium whitespace-nowrap"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}