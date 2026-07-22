"use client";

import { useState, useEffect } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { Loader2, Mail, Trash2, CheckCircle, Circle, Clock, Phone, Save } from "lucide-react";

export default function ContactAdmin() {
  const [messages, setMessages] = useState<any[]>([]);
  const [activeEmail, setActiveEmail] = useState("");
  const [activePhone, setActivePhone] = useState("");
  const [socialLinks, setSocialLinks] = useState<{platform: string, url: string}[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingConfig, setSavingConfig] = useState(false);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    
    // Fetch inbox messages
    const { data: msgData } = await supabase.from("contact_messages").select("*").order("created_at", { ascending: false });
    if (msgData) setMessages(msgData);

    // Fetch config and JSON array
    const { data: configData } = await supabase.from("global_settings").select("active_email, active_phone, social_links").eq("id", 1).maybeSingle();
    if (configData) {
      setActiveEmail(configData.active_email || "");
      setActivePhone(configData.active_phone || "");
      setSocialLinks(configData.social_links || []);
    }
    
    setLoading(false);
  };

  const handleSaveConfig = async () => {
    setSavingConfig(true);
    const { error } = await supabase.from("global_settings").upsert({
      id: 1,
      active_email: activeEmail,
      active_phone: activePhone,
      social_links: socialLinks // Saves the whole array
    });

    if (error) alert("Matrix Error: " + error.message);
    else alert("Comms configuration deployed to live matrix!");
    
    setSavingConfig(false);
  };

  const toggleStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'unread' ? 'read' : 'unread';
    setMessages(messages.map(msg => msg.id === id ? { ...msg, status: newStatus } : msg));
    await supabase.from("contact_messages").update({ status: newStatus }).eq("id", id);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Permanently delete this transmission?")) return;
    setMessages(messages.filter(msg => msg.id !== id));
    await supabase.from("contact_messages").delete().eq("id", id);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(date);
  };

  if (loading) return <div className="flex items-center gap-2 text-gray-500"><Loader2 className="animate-spin" /> Accessing communications matrix...</div>;

  return (
    <div className="max-w-5xl space-y-10 pb-20">
      
      {/* COMMS CONFIGURATION PANEL */}
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-white mb-2">Comms Configuration</h2>
        <p className="text-gray-400">Manage your public contact endpoints and dynamic social links.</p>
        
        <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-6 md:p-8 mt-6 shadow-xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Public Email Address</label>
              <div className="flex items-center bg-[#050505] border border-white/10 rounded-xl px-4 py-3 focus-within:border-white/30 transition-colors">
                <Mail size={16} className="text-gray-500 mr-3" />
                <input type="email" value={activeEmail} onChange={(e) => setActiveEmail(e.target.value)} placeholder="e.g. hello@arjumandlabs.com" className="w-full bg-transparent text-white outline-none text-sm" />
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">WhatsApp / Phone Number</label>
              <div className="flex items-center bg-[#050505] border border-white/10 rounded-xl px-4 py-3 focus-within:border-white/30 transition-colors">
                <Phone size={16} className="text-gray-500 mr-3" />
                <input type="text" value={activePhone} onChange={(e) => setActivePhone(e.target.value)} placeholder="e.g. +92 300 1234567" className="w-full bg-transparent text-white outline-none text-sm" />
              </div>
            </div>

            {/* DYNAMIC SOCIAL LINKS GENERATOR */}
            <div className="md:col-span-2 space-y-4 pt-4 border-t border-white/5">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Dynamic Social Endpoints</label>
                <button 
                  onClick={() => setSocialLinks([...socialLinks, { platform: "", url: "" }])}
                  className="text-xs text-blue-400 hover:text-blue-300 font-mono transition-colors"
                >
                  + Add New Link
                </button>
              </div>

              <div className="space-y-3">
                {socialLinks.length === 0 && (
                  <p className="text-xs text-gray-600 font-mono italic">No social links configured.</p>
                )}
                {socialLinks.map((link, index) => (
                  <div key={index} className="flex flex-col sm:flex-row items-center gap-3">
                    <input 
                      type="text" 
                      value={link.platform} 
                      onChange={(e) => {
                        const newLinks = [...socialLinks];
                        newLinks[index].platform = e.target.value;
                        setSocialLinks(newLinks);
                      }} 
                      placeholder="Platform (e.g. Instagram, GitHub)" 
                      className="w-full sm:w-1/3 bg-[#050505] border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-white/30 transition-colors text-sm" 
                    />
                    <input 
                      type="url" 
                      value={link.url} 
                      onChange={(e) => {
                        const newLinks = [...socialLinks];
                        newLinks[index].url = e.target.value;
                        setSocialLinks(newLinks);
                      }} 
                      placeholder="https://..." 
                      className="w-full sm:flex-1 bg-[#050505] border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-white/30 transition-colors text-sm" 
                    />
                    <button 
                      onClick={() => setSocialLinks(socialLinks.filter((_, i) => i !== index))}
                      className="p-3 text-red-500/50 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all w-full sm:w-auto flex justify-center"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          <div className="flex justify-end pt-6 mt-6 border-t border-white/5">
            <button onClick={handleSaveConfig} disabled={savingConfig} className="bg-white text-black hover:bg-gray-200 px-6 py-2.5 rounded-full font-medium flex items-center gap-2 transition-colors disabled:opacity-50 text-sm">
              {savingConfig ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
              {savingConfig ? "Deploying..." : "Update Endpoints"}
            </button>
          </div>
        </div>
      </div>

      {/* INBOX PANEL */}
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-white mb-2">Inbox Matrix</h2>
        <p className="text-gray-400">Monitor inbound transmissions from the live site.</p>
        
        <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-6 md:p-8 mt-6 shadow-xl min-h-[400px]">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-500 gap-4 py-20">
              <Mail size={48} className="text-white/10" />
              <p className="font-mono text-sm uppercase tracking-widest">Inbox Zero</p>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((msg) => (
                <div key={msg.id} className={`border rounded-2xl p-5 transition-all duration-300 ${msg.status === 'unread' ? 'bg-white/5 border-white/20 shadow-[0_0_15px_rgba(255,255,255,0.05)]' : 'bg-[#050505] border-white/5 opacity-70'}`}>
                  <div className="flex flex-col sm:flex-row justify-between gap-4 items-start sm:items-center border-b border-white/5 pb-4 mb-4">
                    <div>
                      <h4 className="text-white font-medium text-lg flex items-center gap-3">
                        {msg.status === 'unread' && <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>}
                        {msg.name}
                      </h4>
                      <a href={`mailto:${msg.email}`} className="text-sm text-blue-400 hover:text-blue-300 transition-colors font-mono mt-1 block">{msg.email}</a>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-gray-500 font-mono">
                      <span className="flex items-center gap-1"><Clock size={12} /> {formatDate(msg.created_at)}</span>
                      <div className="flex items-center gap-2 ml-2 border-l border-white/10 pl-4">
                        <button onClick={() => toggleStatus(msg.id, msg.status)} className="text-gray-400 hover:text-white transition-colors p-1">{msg.status === 'unread' ? <CheckCircle size={18} /> : <Circle size={18} />}</button>
                        <button onClick={() => handleDelete(msg.id)} className="text-red-500/50 hover:text-red-400 transition-colors p-1"><Trash2 size={18} /></button>
                      </div>
                    </div>
                  </div>
                  <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">{msg.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}