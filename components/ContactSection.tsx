"use client";

import { useState, useEffect } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { Mail, Phone, Loader2 } from "lucide-react";

export default function ContactSection() {
  const [settings, setSettings] = useState({ 
    email: "", 
    phone: "", 
    socialLinks: [] as {platform: string, url: string}[] 
  });
  const [loadingConfig, setLoadingConfig] = useState(true);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    const fetchConfig = async () => {
      const { data } = await supabase.from("global_settings").select("active_email, active_phone, social_links").eq("id", 1).maybeSingle();
      if (data) {
        setSettings({ 
          email: data.active_email || "", 
          phone: data.active_phone || "",
          socialLinks: data.social_links || []
        });
      }
      setLoadingConfig(false);
    };
    fetchConfig();
  }, []);

  // Strips all spaces and special characters to make a clean WhatsApp wa.me link
  const cleanPhoneForWhatsApp = (phone: string) => phone.replace(/[^\d+]/g, '');

  if (loadingConfig) {
    return (
      <div className="flex items-center gap-2 text-gray-500 font-mono text-sm animate-pulse">
        <Loader2 size={16} className="animate-spin"/> Syncing endpoints...
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
      
      {/* Left Column: Content */}
      <div className="space-y-6">
        <h3 className="text-3xl sm:text-4xl md:text-5xl font-medium text-white tracking-tight">Let's build something.</h3>
        <p className="text-gray-400 font-light leading-relaxed text-lg max-w-md">
          Whether you need a scalable backend architecture, a premium mobile application, or a full-stack matrix engineered from scratch, I'm ready to deploy.
        </p>
      </div>

      {/* Right Column: Links & Copyright */}
      <div className="flex flex-col gap-4 overflow-hidden">
        
        {settings.email && (
          <a href={`mailto:${settings.email}`} className="flex items-center gap-4 bg-[#0a0a0a] border border-white/10 hover:border-white/30 p-5 rounded-2xl transition-all group hover:-translate-y-1">
            <div className="w-12 h-12 shrink-0 rounded-full bg-white/5 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Mail className="text-white" size={20} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">Direct Email</p>
              <p className="text-white font-medium text-sm sm:text-base break-all">{settings.email}</p>
            </div>
          </a>
        )}

        {settings.phone && (
          <a href={`https://wa.me/${cleanPhoneForWhatsApp(settings.phone)}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 bg-[#0a0a0a] border border-white/10 hover:border-white/30 p-5 rounded-2xl transition-all group hover:-translate-y-1">
            <div className="w-12 h-12 shrink-0 rounded-full bg-white/5 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Phone className="text-white" size={20} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">WhatsApp</p>
              <p className="text-white font-medium text-sm sm:text-base break-all">{settings.phone}</p>
            </div>
          </a>
        )}

        {/* DYNAMIC SOCIAL LINKS GRID */}
        {settings.socialLinks.length > 0 && (
          <div className="grid grid-cols-2 gap-3 pt-2">
            {settings.socialLinks.map((link, index) => (
              <a 
                key={index} 
                href={link.url} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="flex items-center justify-center gap-3 bg-[#0a0a0a] border border-white/10 hover:border-white/30 py-4 px-4 rounded-xl transition-all group hover:-translate-y-1"
              >
                <span className="text-gray-400 group-hover:text-white transition-colors font-medium text-sm text-center truncate">
                  {link.platform}
                </span>
              </a>
            ))}
          </div>
        )}

        {/* COPYRIGHT STAMP */}
        <div className="pt-8 mt-4 border-t border-white/5">
          <p className="text-gray-500 font-mono text-xs uppercase tracking-widest">
            © 2026 Arjumand Labs. All rights reserved.
          </p>
        </div>

      </div>
    </div>
  );
}