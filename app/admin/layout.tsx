"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, User, TerminalSquare, Award, Mail, ArrowLeft, FileText } from "lucide-react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const navItems = [
    { name: "Works Matrix", href: "/admin/works", icon: LayoutDashboard },
    { name: "About Me", href: "/admin/about", icon: User },
    { name: "Terminal CLI", href: "/admin/terminal", icon: TerminalSquare },
    { name: "Resume Upload", href: "/admin/resume", icon: FileText },
    { name: "Certificates", href: "/admin/certificates", icon: Award },
    { name: "Contact Hub", href: "/admin/contact", icon: Mail },
  ];

  return (
    <div className="min-h-screen bg-[#050505] flex flex-col md:flex-row font-sans">
      
      {/* --- ADMIN SIDEBAR --- */}
      <aside className="w-full md:w-72 bg-[#0a0a0a] border-b md:border-b-0 md:border-r border-white/10 p-6 flex flex-col shrink-0 z-20">
        <div className="mb-8 md:mb-12">
          <h1 className="text-2xl font-bold text-white tracking-tighter">Arjumand OS.</h1>
          <p className="text-xs text-gray-500 font-mono mt-1 uppercase tracking-widest">Admin Control Panel</p>
        </div>
        
        {/* Navigation Menu */}
        <nav className="flex flex-row md:flex-col gap-2 overflow-x-auto md:overflow-visible scrollbar-hide pb-4 md:pb-0">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;
            
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-medium transition-all shrink-0 ${
                  isActive 
                    ? 'bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.1)]' 
                    : 'text-gray-400 hover:bg-white/10 hover:text-white border border-transparent hover:border-white/5'
                }`}
              >
                <Icon size={18} className={isActive ? "text-black" : "text-gray-500"} />
                {item.name}
              </Link>
            );
          })}
        </nav>
        
        {/* Exit Button */}
        <div className="mt-auto hidden md:block pt-8 border-t border-white/5">
          <Link href="/" className="text-sm text-gray-500 hover:text-white transition-colors flex items-center gap-2 group">
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            Back to Live Matrix
          </Link>
        </div>
      </aside>

      {/* --- DYNAMIC ADMIN CONTENT --- */}
      <main className="flex-1 p-4 sm:p-6 md:p-12 overflow-y-auto h-screen scrollbar-hide relative">
        <div className="max-w-5xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}