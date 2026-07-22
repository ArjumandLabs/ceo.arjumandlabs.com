"use client";

import { useState, useEffect } from "react";
import { motion, useScroll, useTransform, useMotionValue, useSpring, AnimatePresence } from "framer-motion";
import ProjectCard from "../components/ProjectCard";
import ProjectModal from "../components/ProjectModal";
import Terminal from "../components/Terminal";
import Cursor from "../components/Cursor";
import Magnetic from "../components/Magnetic";
import AboutSection from "@/components/AboutSection";
import TypewriterText from "../components/TypewriterText"; 
import CertificatesGrid from "@/components/CertificatesGrid";
import Telemetry from "../components/Telemetry"; 
import SkillBadge from "../components/SkillBadge"; 
import ContactSection from "@/components/ContactSection";
import Navbar from "../components/Navbar"; 
import { ArrowRight, Lock, Mail, MessageCircle, X } from "lucide-react";
import { createBrowserClient } from "@supabase/ssr";

export default function Home() {
  const [selectedProject, setSelectedProject] = useState<any | null>(null);
  const [showContactModal, setShowContactModal] = useState(false);
  const [activeFilter, setActiveFilter] = useState("All");
  const [projectsData, setProjectsData] = useState<any[]>([]);

  // Dynamic Data States
  const [heroData, setHeroData] = useState({ 
    name: "Fakhare Arjumand.", 
    skills: ["App Dev", "UI/UX Designer", "Web Architect", "Video Editor", "Database Engineer"] 
  });
  
  const [contactData, setContactData] = useState({
    email: "fakharearjumand.work@gmail.com",
    whatsapp: "+60132749719",
    location: "Kuala Lumpur, Malaysia"
  });

  const defaultAmbient = "rgba(99,102,241,0.3)";
  const [ambientLight, setAmbientLight] = useState(defaultAmbient);

  const { scrollYProgress } = useScroll();
  const rotateRight = useTransform(scrollYProgress, [0, 1], [0, 180]);
  const rotateLeft = useTransform(scrollYProgress, [0, 1], [0, -180]);
  const scaleUp = useTransform(scrollYProgress, [0, 1], [1, 1.5]);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { damping: 25, stiffness: 150, mass: 0.5 });
  const smoothY = useSpring(mouseY, { damping: 25, stiffness: 150, mass: 0.5 });

  const triggerHaptic = () => {
    if (typeof window !== "undefined" && window.navigator && window.navigator.vibrate) {
      window.navigator.vibrate(30); 
    }
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    // Fetch Projects Data
    const fetchProjects = async () => {
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .order("created_at", { ascending: true });
        
      if (data) {
        const formattedProjects = data.map((p) => ({
          id: p.id,
          title: p.title,
          description: p.description,
          techStack: p.tech_stack,
          mediaUrl: p.media_url,
          themeColor: p.theme_color,
          architectureDetails: p.architecture_details,
          category: p.category || 'App Dev'
        }));
        setProjectsData(formattedProjects);
      } else {
        console.error("Failed to fetch projects:", error);
      }
    };
    
    // Supabase Data Fetching for Hero & Modals
    const fetchGlobalData = async () => {
      // 1. Fetch Identity (Name & Skills for Hero) from about_me
      const { data: aboutData } = await supabase.from("about_me").select("name, hero_subtitle").eq("id", 1).maybeSingle();
      if (aboutData) {
        const skillsArray = aboutData.hero_subtitle 
          ? aboutData.hero_subtitle.split('|').map((s: string) => s.trim())
          : ["App Dev", "UI/UX Designer", "Web Architect"];
          
        setHeroData({
          name: aboutData.name || "Fakhare Arjumand.",
          skills: skillsArray
        });
      }

      // 2. Fetch Contact Endpoints for the Popup Modal from global_settings
      const { data: settingsData } = await supabase.from("global_settings").select("active_email, active_phone").eq("id", 1).maybeSingle();
      if (settingsData) {
        setContactData({
          email: settingsData.active_email || "fakharearjumand.work@gmail.com",
          whatsapp: settingsData.active_phone || "+60132749719",
          location: "Kuala Lumpur, Malaysia"
        });
      }
    };

    fetchProjects();
    fetchGlobalData();

    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };

    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (!e.gamma || !e.beta) return;
      const xOffset = (e.gamma / 90) * (window.innerWidth / 2);
      const yOffset = ((e.beta - 45) / 45) * (window.innerHeight / 2);
      
      mouseX.set(window.innerWidth / 2 + xOffset);
      mouseY.set(window.innerHeight / 2 + yOffset);
    };
    
    const playTick = () => {
      try {
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new AudioContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.05);
        gain.gain.setValueAtTime(0.05, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
        osc.start();
        osc.stop(ctx.currentTime + 0.05);
      } catch (e) {}
    };

    const handleInteract = (e: MouseEvent | TouchEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('.interactive') || target.tagName.toLowerCase() === 'button') {
        if (e.type === 'mouseover') playTick();
        if (e.type === 'click' || e.type === 'touchstart') triggerHaptic();
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseover", handleInteract);
    window.addEventListener("click", handleInteract);
    window.addEventListener("touchstart", handleInteract, { passive: true });
    
    if (typeof window !== "undefined" && window.DeviceOrientationEvent) {
      window.addEventListener("deviceorientation", handleOrientation);
    }
    
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseover", handleInteract);
      window.removeEventListener("click", handleInteract);
      window.removeEventListener("touchstart", handleInteract);
      window.removeEventListener("deviceorientation", handleOrientation);
    };
  }, [mouseX, mouseY]);

  return (
    <main className="min-h-screen flex flex-col items-center relative overflow-x-hidden bg-[#050505] transition-colors duration-1000">
      <Cursor />
      <Navbar />
      
      {selectedProject && <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />}

      {/* --- CONTACT POPUP MODAL --- */}
      <AnimatePresence>
        {showContactModal && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-md cursor-pointer" 
              onClick={() => setShowContactModal(false)} 
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }} 
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-[#0a0a0a] border border-white/10 rounded-3xl p-6 sm:p-8 max-w-sm w-full shadow-2xl z-10 flex flex-col gap-4 interactive"
            >
              <button 
                onClick={() => setShowContactModal(false)} 
                className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors p-2"
              >
                <X size={20} />
              </button>
              
              <h3 className="text-2xl font-bold text-white mb-2">Start a Project</h3>
              <p className="text-sm text-gray-400 font-light mb-2">Choose how you'd prefer to connect.</p>
              
              <a 
                href={`mailto:${contactData.email}`} 
                className="flex items-center gap-4 p-4 rounded-xl border border-white/10 hover:bg-white/5 transition-colors text-white group"
              >
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Mail size={18} />
                </div>
                <div>
                  <div className="font-medium">Email Me</div>
                  <div className="text-xs text-gray-500 font-mono">{contactData.email}</div>
                </div>
              </a>
              
              <a 
                href={`https://wa.me/${contactData.whatsapp.replace(/[^0-9]/g, "")}`} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="flex items-center gap-4 p-4 rounded-xl border border-[#25D366]/30 hover:bg-[#25D366]/10 transition-colors text-white group"
              >
                <div className="w-10 h-10 rounded-full bg-[#25D366]/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <MessageCircle size={18} className="text-[#25D366]" />
                </div>
                <div>
                  <div className="font-medium">WhatsApp</div>
                  <div className="text-xs text-gray-500 font-mono">{contactData.whatsapp}</div>
                </div>
              </a>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <motion.div 
        className="pointer-events-none fixed top-0 left-0 w-[800px] h-[800px] 2xl:w-[1200px] 2xl:h-[1200px] rounded-full mix-blend-screen z-0 opacity-40 blur-[150px] transition-all duration-1000"
        style={{
          background: `radial-gradient(circle, ${ambientLight} 0%, rgba(0,0,0,0) 70%)`,
          x: smoothX,
          y: smoothY,
          translateX: "-50%",
          translateY: "-50%",
        }}
      />

      <div className="fixed inset-0 w-full h-screen pointer-events-none z-0 flex items-center justify-center opacity-30">
        <motion.div style={{ rotate: rotateRight, scale: scaleUp }} className="absolute w-[300px] h-[300px] md:w-[600px] md:h-[600px] 2xl:w-[1000px] 2xl:h-[1000px] border border-white/5 rounded-full" />
        <motion.div style={{ rotate: rotateLeft, scale: scaleUp }} className="absolute w-[200px] h-[200px] md:w-[450px] md:h-[450px] 2xl:w-[800px] 2xl:h-[800px] border border-white/10 rounded-full border-dashed" />
      </div>

      {/* --- HERO SECTION --- */}
      <section className="min-h-screen w-full flex flex-col items-center justify-center p-4 sm:p-6 md:p-12 z-10 text-center pointer-events-none pt-20">
        <div className="w-full max-w-[1600px] space-y-4 sm:space-y-6 md:space-y-8 mt-[5vh] sm:mt-[10vh] flex flex-col items-center px-4">
          
          <h1 className="text-[clamp(2.5rem,8vw,10rem)] font-bold tracking-tighter text-white leading-tight drop-shadow-2xl pb-2 sm:pb-4 flex justify-center w-full whitespace-nowrap">
            <TypewriterText text={heroData.name} />
          </h1>
          
          <motion.p 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.0, duration: 1 }} 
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

      {/* --- WORKS SECTION --- */}
      <section id="works" className="w-full max-w-[1440px] 2xl:max-w-[1600px] z-10 p-4 sm:p-6 md:p-12 pt-28 md:pt-36 scroll-mt-20 pb-24 sm:pb-32">
        <div className="flex flex-col md:flex-row items-center gap-4 mb-8 sm:mb-12 text-center md:text-left">
          <h2 className="text-4xl sm:text-5xl md:text-6xl 2xl:text-7xl font-medium text-white tracking-tight">Selected Works</h2>
          <div className="h-px bg-white/10 flex-grow mt-2 md:mt-0 w-2/3 md:w-auto"></div>
        </div>

        {/* Filter Navigation */}
        <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 sm:gap-4 mb-12">
          {["All", "App Dev", "Web Dev", "UI/UX Design"].map((cat) => (
            <button
              key={cat}
              onClick={() => { triggerHaptic(); setActiveFilter(cat); }}
              className={`px-5 py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-300 outline-none ${activeFilter === cat ? 'bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.3)]' : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white border border-white/10'}`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 lg:gap-10 xl:gap-12">
          {projectsData
            .filter(project => activeFilter === "All" || project.category === activeFilter)
            .map((project, index) => (
               <ProjectCard 
                key={project.id || index}
                {...project}
                delay={index * 0.15} 
                onClick={() => { triggerHaptic(); setSelectedProject(project); }}
                onHover={(color) => setAmbientLight(color)}
                onLeave={() => setAmbientLight(defaultAmbient)}
              />
          ))}
        </div>
      </section>

      {/* --- ABOUT SECTION --- */}
      <section id="about" className="w-full max-w-[1440px] 2xl:max-w-[1600px] z-10 p-4 sm:p-6 md:p-12 pt-28 md:pt-36 scroll-mt-20 pb-24 sm:pb-32 border-t border-white/5">
        <div className="flex flex-col md:flex-row items-center gap-4 mb-12 sm:mb-16 md:mb-20 text-center md:text-left">
          <h2 className="text-4xl sm:text-5xl md:text-6xl 2xl:text-7xl font-medium text-white tracking-tight">About Me</h2>
          <div className="h-px bg-white/10 flex-grow mt-2 md:mt-0 w-2/3 md:w-auto"></div>
          <p className="text-base sm:text-lg 2xl:text-xl text-gray-500 font-light mt-4 md:mt-0">Identity & Tech</p>
        </div>

        <AboutSection />
        
        <div id="terminal" className="pt-24 interactive pointer-events-auto w-full scroll-mt-32">       
           <Terminal />
        </div>
      </section>

      {/* --- CERTIFICATES SECTION --- */}
      <section id="certificates" className="w-full max-w-[1440px] 2xl:max-w-[1600px] z-10 p-4 sm:p-6 md:p-12 pt-28 md:pt-36 scroll-mt-20 pb-24 sm:pb-32 border-t border-white/5">
        <div className="flex flex-col md:flex-row items-center gap-4 mb-12 sm:mb-16 md:mb-20 text-center md:text-left">
          <h2 className="text-4xl sm:text-5xl md:text-6xl 2xl:text-7xl font-medium text-white tracking-tight">Certificates</h2>
          <div className="h-px bg-white/10 flex-grow mt-2 md:mt-0 w-2/3 md:w-auto"></div>
          <p className="text-base sm:text-lg 2xl:text-xl text-gray-500 font-light mt-4 md:mt-0">Credentials & Milestones</p>
        </div>

        <CertificatesGrid />
        
      </section>

      {/* --- CONTACT SECTION --- */}
      <section id="contact" className="w-full max-w-[1440px] 2xl:max-w-[1600px] z-10 p-4 sm:p-6 md:p-12 pt-28 md:pt-36 scroll-mt-20 pb-24 sm:pb-32 border-t border-white/5">
        <div className="flex flex-col md:flex-row items-center gap-4 mb-12 sm:mb-16 md:mb-20 text-center md:text-left">
          <h2 className="text-4xl sm:text-5xl md:text-6xl 2xl:text-7xl font-medium text-white tracking-tight">Contact Me</h2>
          <div className="h-px bg-white/10 flex-grow mt-2 md:mt-0 w-2/3 md:w-auto"></div>
          <p className="text-base sm:text-lg 2xl:text-xl text-gray-500 font-light mt-4 md:mt-0">Get in touch.</p>
        </div>

        <ContactSection />
        
      </section>
    </main>
  );
}