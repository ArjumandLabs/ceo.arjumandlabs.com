"use client";

import { useState, useEffect } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { Award, Calendar } from "lucide-react";

export default function CertificatesGrid() {
  const [certificates, setCertificates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    const fetchCerts = async () => {
      const { data } = await supabase
        .from("certificates")
        .select("*")
        .order("created_at", { ascending: false });
        
      if (data) setCertificates(data);
      setLoading(false);
    };
    
    fetchCerts();
  }, []);

  if (loading) return <div className="text-gray-500 font-mono text-sm animate-pulse">Syncing matrix data...</div>;
  
  if (certificates.length === 0) return <div className="text-gray-500 font-light">No credentials deployed to the mainframe yet.</div>;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
      {certificates.map((cert) => (
        <div key={cert.id} className="bg-[#0a0a0a] border border-white/10 hover:border-white/30 transition-colors duration-500 rounded-3xl p-5 flex flex-col gap-4 group">
          <div className="w-full aspect-[4/3] rounded-2xl border border-white/10 overflow-hidden bg-[#050505] relative">
            {cert.image_url ? (
              <img 
                src={cert.image_url} 
                alt={cert.title} 
                className="w-full h-full object-cover opacity-70 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500" 
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Award className="text-white/20 w-12 h-12" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          </div>
          
          <div className="flex flex-col flex-1">
            <h3 className="text-white font-medium text-lg truncate">{cert.title}</h3>
            <p className="text-gray-400 text-sm mt-1">{cert.issuer}</p>
            
            {cert.date && (
              <div className="flex items-center gap-2 mt-auto pt-4 text-xs text-gray-500 font-mono">
                <Calendar size={12} />
                {cert.date}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}