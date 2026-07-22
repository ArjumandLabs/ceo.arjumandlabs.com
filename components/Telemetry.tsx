"use client";

import { useEffect, useState } from "react";
import { Activity, GitCommit, Star, Code2 } from "lucide-react";

export default function Telemetry() {
  const [stats, setStats] = useState({ repos: 0, followers: 0, status: "Syncing..." });
  const GITHUB_USERNAME = "fakharearjumand"; // Put your actual GitHub username here

  useEffect(() => {
    // Fetch live data from GitHub API
    fetch(`https://api.github.com/users/${GITHUB_USERNAME}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.public_repos !== undefined) {
          setStats({ repos: data.public_repos, followers: data.followers, status: "Live" });
        }
      })
      .catch(() => setStats({ ...stats, status: "Offline" }));
  }, []);

  return (
    <div className="w-full mt-8 p-6 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-md">
      <div className="flex items-center justify-between mb-6 border-b border-white/10 pb-4">
        <h3 className="text-white font-medium flex items-center gap-2">
          <Activity size={18} className="text-green-400" /> Live Telemetry
        </h3>
        <span className="text-xs font-mono text-green-400 px-2 py-1 bg-green-400/10 rounded-full">
          {stats.status}
        </span>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-gray-500 text-xs font-mono flex items-center gap-2"><GitCommit size={14}/> Public Repos</span>
          <span className="text-2xl text-white font-medium">{stats.repos > 0 ? stats.repos : '--'}</span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-gray-500 text-xs font-mono flex items-center gap-2"><Star size={14}/> Followers</span>
          <span className="text-2xl text-white font-medium">{stats.followers > 0 ? stats.followers : '--'}</span>
        </div>
        <div className="flex flex-col gap-1 col-span-2 mt-2 pt-4 border-t border-white/5">
          <span className="text-gray-500 text-xs font-mono flex items-center gap-2"><Code2 size={14}/> Architecture Stack Focus</span>
          <span className="text-sm text-gray-300">Heavy indexing on Flutter & React Ecosystems</span>
        </div>
      </div>
    </div>
  );
}