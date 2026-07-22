"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

export default function ProjectModal({ project, onClose }: { project: any, onClose: () => void }) {
  // Lock background scroll when modal mounts
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, []);

  if (!project) return null;

  const handleClose = () => {
    if (typeof window !== "undefined" && window.navigator && window.navigator.vibrate) {
      window.navigator.vibrate(40);
    }
    document.body.style.overflow = "unset";
    onClose();
  };

  // Filter out any empty strings from the database array
  const validDetails = project.architectureDetails?.filter((p: string) => p.trim() !== "") || [];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-6"
      >
        <div className="absolute inset-0 bg-black/80 backdrop-blur-xl cursor-pointer" onClick={handleClose} />
        
        <motion.div
          drag="y"
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={{ top: 0, bottom: 1 }}
          onDragEnd={(e, info) => {
            if (info.offset.y > 100) handleClose();
          }}
          initial={{ opacity: 0, y: "100%" }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: "100%" }}
          transition={{ type: "spring", damping: 25, stiffness: 200 }}
          className="relative w-full sm:max-w-4xl max-h-[90vh] sm:max-h-[85vh] h-full sm:h-auto overflow-y-auto bg-[#0a0a0a] sm:border border-white/10 sm:rounded-3xl rounded-t-3xl shadow-2xl z-10 scrollbar-hide flex flex-col interactive"
        >
          <div className="w-full flex justify-center py-3 sm:hidden absolute top-0 z-30">
            <div className="w-12 h-1.5 bg-white/20 rounded-full" />
          </div>

          <button onClick={handleClose} className="absolute top-4 sm:top-6 right-4 sm:right-6 w-10 h-10 rounded-full bg-black/50 backdrop-blur-md flex items-center justify-center hover:bg-white/20 transition-colors z-20 border border-white/10">
            <X size={20} className="text-white" />
          </button>

          <div 
            className="w-full h-56 sm:h-80 shrink-0 bg-cover bg-center relative" 
            style={{ backgroundImage: `url(${project.mediaUrl})` }}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] to-transparent" />
          </div>

          <div className="p-6 sm:p-12 -mt-12 sm:-mt-20 relative z-10 flex-1">
            <h2 className="text-3xl sm:text-5xl lg:text-6xl font-bold text-white mb-2 tracking-tight">{project.title}</h2>
            
            {project.description && (
              <p className="text-lg sm:text-xl text-gray-300 font-medium leading-relaxed mb-6">
                {project.description}
              </p>
            )}

            <div className="flex flex-wrap gap-2 mb-6 sm:mb-8">
              {project.techStack?.map((tech: string, i: number) => (
                <span key={i} className="px-3 py-1 text-[10px] sm:text-xs rounded-full border border-white/20 text-gray-300 bg-black/50 backdrop-blur-md font-mono">
                  {tech}
                </span>
              ))}
            </div>

            {validDetails.length > 0 && (
              <div className="mt-6 sm:mt-8">
                <h3 className="text-lg sm:text-xl font-medium text-white mb-4 tracking-wide">Architecture Details</h3>
                <ul className="space-y-3 text-gray-400 font-light text-base sm:text-lg leading-relaxed list-disc pl-5 sm:pl-6 marker:text-white/30">
                  {validDetails.map((paragraph: string, i: number) => (
                    <li key={i} className="pl-2">{paragraph}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}