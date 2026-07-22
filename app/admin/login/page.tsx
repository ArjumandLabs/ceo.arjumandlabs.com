"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";
import { ArrowRight, Lock, Eye, EyeOff } from "lucide-react";
import { motion } from "framer-motion";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const sanitizeInput = (value: string) => {
    return value.replace(/['"<>;]/g, "");
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError("Invalid credentials.");
      setLoading(false);
    } else {
      router.push("/admin");
      router.refresh(); 
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#050505] relative overflow-hidden">
      {/* Cinematic Top Spotlight */}
      <div className="absolute top-[-20%] left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-white/[0.03] rounded-full blur-[100px] pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-[400px] px-8 py-12 z-10"
      >
        <div className="flex flex-col items-center text-center mb-12">
          <div className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center mb-6 bg-[#0a0a0a]">
            <Lock size={16} className="text-gray-400" />
          </div>
          <h1 className="text-2xl font-medium text-white tracking-tight">Arjumand Labs</h1>
          <p className="text-sm text-gray-500 mt-2 font-light">Enter your credentials to access the OS.</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(sanitizeInput(e.target.value))}
              placeholder="Email address"
              required
              className="w-full bg-transparent border-b border-white/20 px-0 py-3 text-white outline-none focus:border-white transition-colors text-sm font-light placeholder:text-gray-600"
            />
          </div>

          <div className="space-y-2 relative">
            <input 
              type={showPassword ? "text" : "password"} 
              value={password}
              onChange={(e) => setPassword(sanitizeInput(e.target.value))}
              placeholder="Password"
              required
              className="w-full bg-transparent border-b border-white/20 px-0 py-3 text-white outline-none focus:border-white transition-colors text-sm font-light tracking-widest placeholder:text-gray-600 placeholder:tracking-normal pr-10"
            />
            <button 
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-0 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors focus:outline-none"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          <div className="flex items-center justify-between pt-2">
            <label className="flex items-center gap-2 cursor-pointer group">
              <div className={`w-4 h-4 rounded flex items-center justify-center border transition-colors ${rememberMe ? 'bg-white border-white' : 'border-white/20 group-hover:border-white/50'}`}>
                {rememberMe && <div className="w-2 h-2 bg-black rounded-sm" />}
              </div>
              <span className="text-xs text-gray-500 group-hover:text-gray-300 transition-colors">Remember me</span>
              {/* Hidden native checkbox to handle the actual state */}
              <input 
                type="checkbox" 
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="hidden"
              />
            </label>

            <button 
              type="button"
              onClick={() => alert("To reset your password, please access the Supabase Project Dashboard.")}
              className="text-xs text-gray-500 hover:text-white transition-colors"
            >
              Forgot password?
            </button>
          </div>

          {error && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-400 text-xs text-center pt-2">
              {error}
            </motion.p>
          )}

          <button 
            type="submit" 
            disabled={loading}
            className="w-full mt-8 bg-white hover:bg-gray-200 text-black font-medium py-3 rounded-full flex items-center justify-center gap-2 transition-all disabled:opacity-50 text-sm group"
          >
            {loading ? "Authenticating..." : "Sign In"}
            {!loading && <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />}
          </button>
        </form>
      </motion.div>
    </div>
  );
}