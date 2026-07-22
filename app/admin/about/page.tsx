"use client";

import { useState, useEffect } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { Save, Loader2, Upload, User, Plus, X } from "lucide-react";

export default function AboutAdmin() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [name, setName] = useState("");
  const [heroSubtitle, setHeroSubtitle] = useState("");
  const [role, setRole] = useState("");
  const [bio, setBio] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [techStack, setTechStack] = useState<string[]>([]);
  const [newTech, setNewTech] = useState("");

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    fetchAboutData();
  }, []);

  const fetchAboutData = async () => {
    setLoading(true);
    const { data } = await supabase.from("about_me").select("*").eq("id", 1).maybeSingle();
    
    if (data) {
      setName(data.name || "");
      setHeroSubtitle(data.hero_subtitle || "");
      setRole(data.role || "");
      setBio(data.bio || "");
      setImageUrl(data.profile_image_url || "");
      setTechStack(data.tech_stack || []);
    }
    setLoading(false);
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
          const MAX_WIDTH = 800; 
          const scaleSize = MAX_WIDTH / img.width;
          canvas.width = MAX_WIDTH;
          canvas.height = img.height * scaleSize;

          const ctx = canvas.getContext("2d");
          ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);

          canvas.toBlob((blob) => {
            if (blob) {
              const compressedFile = new File([blob], file.name.replace(/\.[^/.]+$/, ".webp"), { type: "image/webp" });
              resolve(compressedFile);
            } else reject(new Error("Compression failed"));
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
      const fileName = `profile-${Date.now()}-${Math.random().toString(36).substring(2)}.webp`;

      const { error: uploadError } = await supabase.storage
        .from('portfolio_media')
        .upload(fileName, compressedFile);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('portfolio_media')
        .getPublicUrl(fileName);

      setImageUrl(publicUrl);
    } catch (err: any) {
      alert("Upload failed: " + err.message);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSave = async () => {
    if (!name) return alert("Name is required.");
    setSaving(true);

    const payload = {
      id: 1,
      name,
      hero_subtitle: heroSubtitle,
      role,
      bio,
      profile_image_url: imageUrl,
      tech_stack: techStack
    };

    const { error } = await supabase.from("about_me").upsert(payload);

    if (error) {
      alert("Matrix Error: " + error.message);
    } else {
      alert("Identity deployed to mainframe!");
    }
    setSaving(false);
  };

  const addTech = () => { 
    if (newTech.trim() && !techStack.includes(newTech.trim())) { 
      setTechStack([...techStack, newTech.trim()]); 
      setNewTech(""); 
    } 
  };

  if (loading) return <div className="flex items-center gap-2 text-gray-500"><Loader2 className="animate-spin" /> Syncing identity...</div>;

  return (
    <div className="max-w-4xl space-y-8 pb-20">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-white mb-2">Identity Matrix</h2>
        <p className="text-gray-400">Manage your central biography, avatar, and active skill tree.</p>
      </div>

      <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-6 md:p-8 shadow-xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Avatar Column */}
          <div className="md:col-span-1 space-y-4 flex flex-col items-center">
            <div className="w-40 h-40 rounded-full border-2 border-white/10 overflow-hidden bg-[#050505] flex items-center justify-center relative group">
              {imageUrl ? (
                <img src={imageUrl} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <User className="w-16 h-16 text-white/20" />
              )}
              
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <label className="cursor-pointer flex flex-col items-center gap-2 text-white text-xs font-medium">
                  {uploadingImage ? <Loader2 className="animate-spin" size={20} /> : <Upload size={20} />}
                  {uploadingImage ? "Processing..." : "Update Image"}
                  <input type="file" accept="image/png, image/jpeg, image/webp" className="hidden" onChange={handleImageUpload} disabled={uploadingImage} />
                </label>
              </div>
            </div>
            <p className="text-[10px] text-gray-500 font-mono uppercase tracking-widest text-center">Auto-compressing Avatar</p>
          </div>

          {/* Form Column */}
          <div className="md:col-span-2 space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Display Name (Hero & About)</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-[#050505] border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-white/30 transition-colors text-sm" />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Hero Skills Subtitle (Landing Page)</label>
              <input type="text" value={heroSubtitle} onChange={(e) => setHeroSubtitle(e.target.value)} placeholder="e.g. Software Engineer | Flutter & Firebase" className="w-full bg-[#050505] border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-white/30 transition-colors text-sm" />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Professional Role (About Section)</label>
              <input type="text" value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g. Lead Architect / Founder" className="w-full bg-[#050505] border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-white/30 transition-colors text-sm" />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Master Biography</label>
              <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={5} className="w-full bg-[#050505] border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-white/30 transition-colors text-sm resize-none" />
            </div>

            <div className="space-y-4">
              <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Active Tech Stack</label>
              <div className="flex flex-wrap gap-2">
                {techStack.map((tech, index) => (
                  <div key={index} className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-lg px-3 py-1.5">
                    <span className="text-xs text-gray-200">{tech}</span>
                    <button onClick={() => setTechStack(techStack.filter((_, i) => i !== index))} className="text-gray-500 hover:text-red-400"><X size={12} /></button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input type="text" value={newTech} onChange={(e) => setNewTech(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addTech()} className="flex-1 bg-[#050505] border border-white/10 rounded-lg px-3 py-2 text-white outline-none text-xs" placeholder="Add technology (e.g. Next.js, Python)..." />
                <button type="button" onClick={addTech} className="bg-white/10 hover:bg-white/20 text-white px-3 rounded-lg transition-colors"><Plus size={16} /></button>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-8 mt-8 border-t border-white/5">
          <button onClick={handleSave} disabled={saving} className="bg-white text-black hover:bg-gray-200 px-8 py-3 rounded-full font-medium flex items-center gap-2 transition-colors disabled:opacity-50 text-sm">
            {saving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
            {saving ? "Deploying..." : "Update Identity"}
          </button>
        </div>
      </div>
    </div>
  );
}