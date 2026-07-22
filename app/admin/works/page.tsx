"use client";

import { useState, useEffect } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { Save, Plus, X, Trash2, Edit2, Loader2, Upload, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const themePresets = [
  { name: "Neon Blue", value: "rgba(59, 130, 246, 0.4)", bgClass: "bg-blue-500" },
  { name: "Matrix Green", value: "rgba(34, 197, 94, 0.4)", bgClass: "bg-green-500" },
  { name: "Cyber Purple", value: "rgba(168, 85, 247, 0.4)", bgClass: "bg-purple-500" },
  { name: "Alert Red", value: "rgba(239, 68, 68, 0.4)", bgClass: "bg-red-500" },
  { name: "Sunburst", value: "rgba(249, 115, 22, 0.4)", bgClass: "bg-orange-500" },
  { name: "Ghost White", value: "rgba(255, 255, 255, 0.2)", bgClass: "bg-white" },
];

export default function WorksAdmin() {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [themeColor, setThemeColor] = useState(themePresets[0].value);
  const [category, setCategory] = useState("App Dev");
  const [techStack, setTechStack] = useState<string[]>([]);
  const [newTech, setNewTech] = useState("");
  const [architecture, setArchitecture] = useState<string[]>([]);
  const [newArch, setNewArch] = useState("");

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    setLoading(true);
    const { data } = await supabase.from("projects").select("*").order("created_at", { ascending: true });
    if (data) setProjects(data);
    setLoading(false);
  };

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setMediaUrl("");
    setThemeColor(themePresets[0].value);
    setCategory("App Dev");
    setTechStack([]);
    setArchitecture([]);
    setEditingId(null);
    setIsEditing(false);
  };

  const handleEdit = (project: any) => {
    setTitle(project.title);
    setDescription(project.description);
    setMediaUrl(project.media_url);
    setThemeColor(project.theme_color || themePresets[0].value);
    setCategory(project.category || "App Dev");
    setTechStack(project.tech_stack || []);
    setArchitecture(project.architecture_details || []);
    setEditingId(project.id);
    setIsEditing(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this project?")) return;
    
    const { error } = await supabase.from("projects").delete().eq("id", id);
    if (error) {
      alert("Delete Failed: " + error.message);
      return;
    }
    fetchProjects();
  };

  const compressImage = (file: File): Promise<File> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const MAX_WIDTH = 1200; 
          const scaleSize = MAX_WIDTH / img.width;
          canvas.width = MAX_WIDTH;
          canvas.height = img.height * scaleSize;

          const ctx = canvas.getContext("2d");
          ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);

          canvas.toBlob((blob) => {
            if (blob) {
              const compressedFile = new File([blob], file.name.replace(/\.[^/.]+$/, ".webp"), {
                type: "image/webp",
              });
              resolve(compressedFile);
            } else {
              reject(new Error("Compression failed"));
            }
          }, "image/webp", 0.75);
        };
      };
    });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    
    try {
      const compressedFile = await compressImage(file);
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.webp`;

      const { error: uploadError } = await supabase.storage
        .from('portfolio_media')
        .upload(fileName, compressedFile);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('portfolio_media')
        .getPublicUrl(fileName);

      setMediaUrl(publicUrl);
    } catch (err: any) {
      alert("Upload failed: " + err.message);
    } finally {
      setUploadingImage(false);
    }
  };

  // --- UPGRADED: ERROR HANDLING ON SAVE ---
  const handleSave = async () => {
    if (!title) return alert("Title is required.");
    setSaving(true);

    const payload = {
      title, 
      description, 
      media_url: mediaUrl, 
      theme_color: themeColor,
      category, 
      tech_stack: techStack, 
      architecture_details: architecture,
    };

    let saveError = null;

    if (editingId) {
      const { error } = await supabase.from("projects").update(payload).eq("id", editingId);
      saveError = error;
    } else {
      const { error } = await supabase.from("projects").insert([payload]);
      saveError = error;
    }

    if (saveError) {
      alert("Matrix Error: " + saveError.message);
      setSaving(false);
      return;
    }

    setSaving(false);
    resetForm();
    fetchProjects();
  };

  const addTech = () => { if (newTech.trim() && !techStack.includes(newTech.trim())) { setTechStack([...techStack, newTech.trim()]); setNewTech(""); } };
  const addArch = () => { if (newArch.trim()) { setArchitecture([...architecture, newArch.trim()]); setNewArch(""); } };

  if (loading) return <div className="flex items-center gap-2 text-gray-500"><Loader2 className="animate-spin" /> Syncing with matrix...</div>;

  return (
    <div className="max-w-5xl space-y-8 pb-20">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-white mb-2">Works Matrix</h2>
        <p className="text-gray-400">Manage your project portfolio, colors, and auto-compress media.</p>
      </div>

      <AnimatePresence>
        {isEditing && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-6 md:p-8 space-y-8 shadow-xl overflow-hidden">
            <div className="flex justify-between items-center border-b border-white/10 pb-4">
              <h3 className="text-xl font-medium text-white">{editingId ? "Edit Project" : "Initialize New Project"}</h3>
              <button onClick={resetForm} className="text-gray-500 hover:text-white transition-colors"><X size={20} /></button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Project Title</label>
                <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full bg-[#050505] border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-white/30 transition-colors text-sm" placeholder="e.g. ZYSOF ERP" />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Category</label>
                <div className="flex gap-2 h-[46px]">
                  {["App Dev", "Web Dev", "UI/UX Design"].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`flex-1 rounded-xl text-xs font-medium transition-colors border ${category === cat ? 'bg-white text-black border-white' : 'bg-[#050505] text-gray-400 border-white/10 hover:border-white/30'}`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Theme Color</label>
                <div className="flex items-center gap-3 bg-[#050505] border border-white/10 rounded-xl px-4 py-3 h-[46px]">
                  {themePresets.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => setThemeColor(preset.value)}
                      title={preset.name}
                      className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${preset.bgClass} ${themeColor === preset.value ? 'ring-2 ring-white ring-offset-2 ring-offset-[#050505] scale-110' : 'opacity-50 hover:opacity-100 hover:scale-110'}`}
                    >
                      {themeColor === preset.value && <Check size={12} className="text-white/80" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Short Description</label>
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className="w-full bg-[#050505] border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-white/30 transition-colors text-sm resize-none" placeholder="A brief overview of the project..." />
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Media (Upload auto-compresses to WebP)</label>
                <div className="flex gap-3">
                  <input type="text" value={mediaUrl} onChange={(e) => setMediaUrl(e.target.value)} className="flex-1 bg-[#050505] border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-white/30 transition-colors text-sm" placeholder="Upload a file or paste a link..." />
                  <label className="bg-white/10 hover:bg-white/20 text-white px-6 rounded-xl cursor-pointer transition-colors flex items-center justify-center gap-2 text-sm font-medium border border-white/5 whitespace-nowrap">
                    {uploadingImage ? <Loader2 className="animate-spin" size={16} /> : <Upload size={16} />}
                    {uploadingImage ? "Compressing..." : "Upload File"}
                    <input type="file" accept="image/png, image/jpeg, image/webp" className="hidden" onChange={handleImageUpload} disabled={uploadingImage} />
                  </label>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 border-t border-white/5">
              <div className="space-y-4">
                <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Tech Stack Matrix</label>
                <div className="flex flex-wrap gap-2">
                  {techStack.map((tech, index) => (
                    <div key={index} className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-lg px-3 py-1.5">
                      <span className="text-xs text-gray-200">{tech}</span>
                      <button onClick={() => setTechStack(techStack.filter((_, i) => i !== index))} className="text-gray-500 hover:text-red-400"><X size={12} /></button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input type="text" value={newTech} onChange={(e) => setNewTech(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addTech()} className="flex-1 bg-[#050505] border border-white/10 rounded-lg px-3 py-2 text-white outline-none text-xs" placeholder="Add technology..." />
                  <button type="button" onClick={addTech} className="bg-white/10 hover:bg-white/20 text-white px-3 rounded-lg transition-colors"><Plus size={16} /></button>
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Architecture Details (Bullet Points)</label>
                <div className="space-y-2">
                  {architecture.map((arch, index) => (
                    <div key={index} className="flex items-start gap-3 bg-white/5 border border-white/10 rounded-lg p-3">
                      <span className="text-xs text-gray-300 flex-1">{arch}</span>
                      <button onClick={() => setArchitecture(architecture.filter((_, i) => i !== index))} className="text-gray-500 hover:text-red-400 mt-0.5"><X size={14} /></button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2 items-start">
                  <textarea value={newArch} onChange={(e) => setNewArch(e.target.value)} rows={2} className="flex-1 bg-[#050505] border border-white/10 rounded-lg px-3 py-2 text-white outline-none text-xs resize-none" placeholder="Add an architectural highlight..." />
                  <button type="button" onClick={addArch} className="bg-white/10 hover:bg-white/20 text-white h-[52px] px-3 rounded-lg transition-colors flex items-center justify-center"><Plus size={16} /></button>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <button onClick={handleSave} disabled={saving} className="bg-white text-black hover:bg-gray-200 px-8 py-3 rounded-full font-medium flex items-center gap-2 transition-colors disabled:opacity-50 text-sm">
                {saving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
                {saving ? "Deploying..." : "Deploy to Mainframe"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!isEditing && (
        <div className="space-y-4">
          <button onClick={() => setIsEditing(true)} className="w-full py-4 border border-white/10 border-dashed rounded-2xl text-gray-400 hover:text-white hover:bg-white/5 hover:border-white/30 transition-all flex items-center justify-center gap-2 font-medium text-sm">
            <Plus size={18} /> Add New Node
          </button>
          <div className="grid grid-cols-1 gap-4">
            {projects.map((project) => (
              <div key={project.id} className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-5 flex items-center justify-between group hover:border-white/20 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl border border-white/10 overflow-hidden bg-[#050505]">
                    {project.media_url && <img src={project.media_url} alt={project.title} className="w-full h-full object-cover opacity-50 group-hover:opacity-100 transition-opacity" />}
                  </div>
                  <div>
                    <h4 className="text-white font-medium">{project.title}</h4>
                    <p className="text-xs text-gray-500 font-mono mt-1">{project.category} • {project.tech_stack?.length || 0} technologies integrated</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleEdit(project)} className="p-2 bg-white/5 hover:bg-white/10 text-gray-300 rounded-lg transition-colors"><Edit2 size={16} /></button>
                  <button onClick={() => handleDelete(project.id)} className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors"><Trash2 size={16} /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}