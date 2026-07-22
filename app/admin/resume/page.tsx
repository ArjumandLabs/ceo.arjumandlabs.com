"use client";

import { useState, useEffect } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { Save, Loader2, UploadCloud, FileText, CheckCircle2 } from "lucide-react";

export default function ResumeAdmin() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [resumeUrl, setResumeUrl] = useState("");
  const [fileName, setFileName] = useState("");

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    fetchGlobalData();
  }, []);

  const fetchGlobalData = async () => {
    setLoading(true);
    // USING maybeSingle() PREVENTS CRASHES IF THE ROW DOESN'T EXIST YET
    const { data } = await supabase.from("global_settings").select("resume_url").eq("id", 1).maybeSingle();
    if (data?.resume_url) {
      setResumeUrl(data.resume_url);
      setFileName("Active_Resume_Matrix.pdf"); // Placeholder name for existing file
    }
    setLoading(false);
  };

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // STRICT PDF ENFORCEMENT
    if (file.type !== "application/pdf") {
      alert("System restricted: Only valid PDF files are permitted.");
      return;
    }

    setUploading(true);
    setFileName(file.name);
    
    try {
      const storageFileName = `resume-${Date.now()}.pdf`;

      const { error: uploadError } = await supabase.storage
        .from('portfolio_media')
        .upload(storageFileName, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('portfolio_media')
        .getPublicUrl(storageFileName);

      setResumeUrl(publicUrl);
    } catch (err: any) {
      alert("Upload failed: " + err.message);
      setFileName("");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    
    // USING upsert TO GUARANTEE IT SAVES EVEN IF ROW 1 WAS DELETED
    const { error } = await supabase
      .from("global_settings")
      .upsert({ id: 1, resume_url: resumeUrl });

    if (error) {
      alert("Matrix Error: " + error.message);
    } else {
      alert("Resume successfully deployed to mainframe!");
    }
    
    setSaving(false);
  };

  if (loading) return <div className="flex items-center gap-2 text-gray-500"><Loader2 className="animate-spin" /> Accessing mainframe...</div>;

  return (
    <div className="max-w-3xl space-y-8 pb-20">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-white mb-2">Resume Matrix</h2>
        <p className="text-gray-400">Upload your master PDF CV directly to the server.</p>
      </div>

      <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-6 md:p-8 space-y-8 shadow-xl">
        
        {/* MASSIVE UPLOAD DROPZONE */}
        <div className="relative border-2 border-dashed border-white/10 hover:border-white/30 bg-[#050505] rounded-2xl p-10 flex flex-col items-center justify-center text-center transition-all group">
          <input 
            type="file" 
            accept="application/pdf" 
            onChange={handlePdfUpload} 
            disabled={uploading} 
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          />
          
          <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            {uploading ? (
              <Loader2 className="animate-spin text-white" size={28} />
            ) : (
              <UploadCloud className="text-gray-400 group-hover:text-white transition-colors" size={28} />
            )}
          </div>
          
          <h3 className="text-lg font-medium text-white mb-1">
            {uploading ? "Encrypting and Uploading..." : "Click or Drag PDF here"}
          </h3>
          <p className="text-sm text-gray-500 font-mono">Max file size: 5MB • PDF Only</p>
        </div>

        {/* ACTIVE FILE STATUS */}
        {resumeUrl && (
          <div className="p-5 border border-green-500/20 bg-green-500/5 rounded-xl flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center shrink-0">
                <FileText className="text-green-400" size={20} />
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-medium text-white truncate">{fileName || "Active_Resume.pdf"}</p>
                <p className="text-xs text-green-400 font-mono mt-0.5 flex items-center gap-1">
                  <CheckCircle2 size={12} /> Ready for Deployment
                </p>
              </div>
            </div>
            
            <a 
              href={resumeUrl} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg text-xs font-medium transition-colors border border-white/10 shrink-0 z-20 relative"
            >
              Verify File
            </a>
          </div>
        )}

        <div className="flex justify-end pt-4 border-t border-white/5">
          <button 
            onClick={handleSave} 
            disabled={saving || !resumeUrl} 
            className="bg-white text-black hover:bg-gray-200 px-8 py-3 rounded-full font-medium flex items-center gap-2 transition-colors disabled:opacity-50 text-sm w-full md:w-auto justify-center"
          >
            {saving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
            {saving ? "Deploying to Global State..." : "Deploy to Mainframe"}
          </button>
        </div>
      </div>
    </div>
  );
}