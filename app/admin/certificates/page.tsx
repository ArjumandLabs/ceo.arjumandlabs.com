"use client";

import { useState, useEffect } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { Save, Plus, X, Trash2, Loader2, Upload, Award } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function CertificatesAdmin() {
  const [certificates, setCertificates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  const [title, setTitle] = useState("");
  const [issuer, setIssuer] = useState("");
  const [date, setDate] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    fetchCertificates();
  }, []);

  const fetchCertificates = async () => {
    setLoading(true);
    const { data } = await supabase.from("certificates").select("*").order("created_at", { ascending: false });
    if (data) setCertificates(data);
    setLoading(false);
  };

  const resetForm = () => {
    setTitle("");
    setIssuer("");
    setDate("");
    setImageUrl("");
    setIsAdding(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this credential from the matrix?")) return;
    const { error } = await supabase.from("certificates").delete().eq("id", id);
    if (error) alert("Delete Failed: " + error.message);
    else fetchCertificates();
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
          const MAX_WIDTH = 1000; 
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
      const fileName = `cert-${Date.now()}-${Math.random().toString(36).substring(2)}.webp`;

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
    if (!title || !issuer || !imageUrl) return alert("Title, Issuer, and Image are required.");
    setSaving(true);

    const payload = { title, issuer, date, image_url: imageUrl };
    const { error } = await supabase.from("certificates").insert([payload]);

    if (error) {
      alert("Matrix Error: " + error.message);
    } else {
      resetForm();
      fetchCertificates();
    }
    setSaving(false);
  };

  if (loading) return <div className="flex items-center gap-2 text-gray-500"><Loader2 className="animate-spin" /> Syncing credentials...</div>;

  return (
    <div className="max-w-5xl space-y-8 pb-20">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-white mb-2">Certificates Matrix</h2>
        <p className="text-gray-400">Deploy technical certifications, degrees, and academic credentials.</p>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-6 md:p-8 space-y-6 shadow-xl overflow-hidden">
            <div className="flex justify-between items-center border-b border-white/10 pb-4">
              <h3 className="text-xl font-medium text-white">Initialize New Credential</h3>
              <button onClick={resetForm} className="text-gray-500 hover:text-white transition-colors"><X size={20} /></button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Credential Title</label>
                <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full bg-[#050505] border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-white/30 transition-colors text-sm" placeholder="e.g. AWS Cloud Practitioner" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Issuing Organization</label>
                <input type="text" value={issuer} onChange={(e) => setIssuer(e.target.value)} className="w-full bg-[#050505] border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-white/30 transition-colors text-sm" placeholder="e.g. Amazon Web Services" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Date Achieved (Optional)</label>
                <input type="text" value={date} onChange={(e) => setDate(e.target.value)} className="w-full bg-[#050505] border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-white/30 transition-colors text-sm" placeholder="e.g. July 2026" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Scan / Image (Auto-compresses to WebP)</label>
                <div className="flex gap-3">
                  <input type="text" value={imageUrl} readOnly className="flex-1 bg-[#050505] border border-white/10 rounded-xl px-4 py-3 text-white outline-none text-sm text-gray-500" placeholder="Awaiting upload..." />
                  <label className="bg-white/10 hover:bg-white/20 text-white px-6 rounded-xl cursor-pointer transition-colors flex items-center justify-center gap-2 text-sm font-medium border border-white/5 whitespace-nowrap">
                    {uploadingImage ? <Loader2 className="animate-spin" size={16} /> : <Upload size={16} />}
                    {uploadingImage ? "Compressing..." : "Upload File"}
                    <input type="file" accept="image/png, image/jpeg, image/webp" className="hidden" onChange={handleImageUpload} disabled={uploadingImage} />
                  </label>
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

      {!isAdding && (
        <div className="space-y-4">
          <button onClick={() => setIsAdding(true)} className="w-full py-4 border border-white/10 border-dashed rounded-2xl text-gray-400 hover:text-white hover:bg-white/5 hover:border-white/30 transition-all flex items-center justify-center gap-2 font-medium text-sm">
            <Plus size={18} /> Add New Credential
          </button>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {certificates.map((cert) => (
              <div key={cert.id} className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-5 flex gap-4 group hover:border-white/20 transition-colors relative overflow-hidden">
                <div className="w-20 h-20 shrink-0 rounded-xl border border-white/10 overflow-hidden bg-[#050505]">
                  {cert.image_url ? <img src={cert.image_url} alt={cert.title} className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-opacity" /> : <Award className="w-full h-full p-4 text-white/20" />}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-white font-medium truncate">{cert.title}</h4>
                  <p className="text-sm text-gray-400 truncate">{cert.issuer}</p>
                  <p className="text-xs text-gray-500 font-mono mt-2">{cert.date || 'No date specified'}</p>
                </div>
                <button onClick={() => handleDelete(cert.id)} className="absolute top-4 right-4 p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors opacity-0 group-hover:opacity-100"><Trash2 size={16} /></button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}