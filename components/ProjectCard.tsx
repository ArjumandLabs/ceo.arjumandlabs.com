"use client";

import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

interface ProjectCardProps {
  title: string;
  description: string;
  techStack: string[];
  delay: number;
  mediaUrl?: string;
  themeColor: string;
  onClick: () => void;
  onHover: (color: string) => void;
  onLeave: () => void;
}

export default function ProjectCard({ title, description, techStack, delay, mediaUrl, themeColor, onClick, onHover, onLeave }: ProjectCardProps) {
  return (
    <motion.div 
      onClick={onClick}
      onMouseEnter={() => onHover(themeColor)}
      onMouseLeave={onLeave}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
      className="relative w-full h-[400px] rounded-2xl overflow-hidden border border-white/10 bg-[#0a0a0a] cursor-pointer interactive shadow-xl"
    >
      {/* Static Background Image - Always Visible */}
      {mediaUrl && (
        <div 
          className="absolute inset-0 w-full h-full bg-cover bg-center opacity-40 transition-transform duration-700 hover:scale-105"
          style={{ backgroundImage: `url(${mediaUrl})` }}
        />
      )}
      
      {/* Static Gradient Overlay for Text Readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/50 to-black/10" />

      {/* Card Content */}
      <div className="absolute inset-0 p-6 sm:p-8 flex flex-col justify-end z-10">
        <div className="flex justify-between items-end mb-4">
          <h3 className="text-2xl sm:text-3xl font-bold text-white">{title}</h3>
          
          {/* Static Glass Button */}
          <div className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20">
            <ArrowUpRight className="text-white" size={20} />
          </div>
        </div>
        
        <p className="text-gray-300 font-light text-sm mb-6 max-w-sm line-clamp-3 sm:line-clamp-none">
          {description}
        </p>
        
        <div className="flex flex-wrap gap-2">
          {techStack.map((tech, i) => (
            <span key={i} className="px-3 py-1 text-[10px] sm:text-xs rounded-full border border-white/20 text-gray-200 backdrop-blur-md bg-black/40 font-mono">
              {tech}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}