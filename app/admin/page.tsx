export default function AdminDashboard() {
  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-white mb-2">Command Center</h2>
        <p className="text-gray-400">Welcome back, Architect. System resources are optimal.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-[#0a0a0a] border border-white/10 shadow-xl">
          <div className="text-4xl font-bold text-white mb-1">4</div>
          <div className="text-sm text-gray-500 uppercase tracking-wider font-mono">Active Projects</div>
        </div>
        <div className="p-6 rounded-2xl bg-[#0a0a0a] border border-white/10 shadow-xl">
          <div className="text-4xl font-bold text-white mb-1">0</div>
          <div className="text-sm text-gray-500 uppercase tracking-wider font-mono">Certificates</div>
        </div>
        <div className="p-6 rounded-2xl bg-[#0a0a0a] border border-green-500/20 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 blur-3xl rounded-full" />
          <div className="text-green-400 text-sm font-mono mb-2 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            SYSTEM ONLINE
          </div>
          <div className="text-sm text-gray-400">Database connected and syncing.</div>
        </div>
      </div>
    </div>
  );
}