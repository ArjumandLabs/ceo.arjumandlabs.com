"use client";

import { useState, useEffect } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { Save, Plus, X, Loader2 } from "lucide-react";

export default function HeroAdmin() {
  const [name, setName] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const { data, error } = await supabase
      .from("global_settings")
      .select("hero_name, hero_skills")
      .eq("id", 1)
      .single();

    if (data) {
      setName(data.hero_name || "");
      setSkills(data.hero_skills || []);
    }
    setLoading(false);
  };

  const addSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill("");
    }
  };

  const removeSkill = (indexToRemove: number) => {
    setSkills(skills.filter((_, index) => index !== indexToRemove));
  };

  const handleSave = async () => {
    setSaving(true);
    const { error } = await supabase
      .from("global_settings")
      .update({
        hero_name: name,
        hero_skills: skills,
      })
      .eq("id", 1);
      
    setSaving(false);
    if (!error) alert("Hero section updated successfully.");
  };

  if (loading) {
    return <div className="flex items-center gap-2 text-gray-500"><Loader2 className="animate-spin" /> Syncing with database...</div>;
  }

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-white mb-2">Hero Section</h2>
        <p className="text-gray-400">Manage your main landing typography and skill matrix.</p>
      </div>

      <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-6 md:p-8 space-y-8 shadow-xl">
        
        {/* Name Input */}
        <div className="space-y-3">
          <label className="text-xs font-mono text-gray-400 uppercase tracking-wider">Typewriter Name</label>
          <input 
            type="text" 
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-[#050505] border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-white/30 transition-colors font-medium text-lg"
            placeholder="Fakhare Arjumand."
          />
        </div>

        {/* Skills Manager */}
        <div className="space-y-4">
          <label className="text-xs font-mono text-gray-400 uppercase tracking-wider">Skill Cloud</label>
          
          <div className="flex flex-wrap gap-2 mb-4">
            {skills.map((skill, index) => (
              <div key={index} className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-lg px-3 py-1.5">
                <span className="text-sm text-gray-200">{skill}</span>
                <button onClick={() => removeSkill(index)} className="text-gray-500 hover:text-red-400 transition-colors">
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>

          <div className="flex gap-3">
            <input 
              type="text" 
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addSkill()}
              className="flex-1 bg-[#050505] border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-white/30 transition-colors text-sm"
              placeholder="e.g. Cloud Engineering"
            />
            <button 
              onClick={addSkill}
              className="bg-white/10 hover:bg-white/20 text-white px-4 rounded-xl transition-colors flex items-center justify-center"
            >
              <Plus size={20} />
            </button>
          </div>
        </div>

      </div>

      {/* Save Action */}
      <div className="flex justify-end pt-4">
        <button 
          onClick={handleSave}
          disabled={saving}
          className="bg-white text-black hover:bg-gray-200 px-8 py-3 rounded-full font-medium flex items-center gap-2 transition-colors disabled:opacity-50"
        >
          {saving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
          {saving ? "Deploying..." : "Deploy Changes"}
        </button>
      </div>
    </div>
  );
}