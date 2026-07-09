'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { fetchAPI } from '@/lib/api';

interface LeaderboardEntry {
  rank: number;
  company_name: string;
  company_value: number;
  upgrade_level: number;
}

export default function Leaderboard() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAPI('/leaderboard')
      .then(data => {
        setEntries(data);
      })
      .catch(() => {
        setError('Failed to load leaderboard.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <main className="flex min-h-screen flex-col items-center p-6 md:p-12 relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-[10%] right-[-10%] w-96 h-96 bg-[var(--neon-blue)] rounded-full mix-blend-screen filter blur-[120px] opacity-10 animate-pulse-slow"></div>
      
      <div className="w-full max-w-4xl mb-8 flex flex-col sm:flex-row justify-between items-center gap-y-4 z-10">
        <h1 className="text-3xl md:text-4xl font-bold display-font bg-clip-text text-transparent bg-gradient-to-r from-[var(--neon-blue)] to-[var(--neon-purple)]">
          Global Leaderboard
        </h1>
        <Link href="/dashboard" className="text-xs font-bold uppercase tracking-wider px-4 py-2 border border-gray-600 text-gray-300 hover:border-[var(--neon-blue)] hover:text-[var(--neon-blue)] transition-colors rounded text-center w-full sm:w-auto">
          Back to Operations
        </Link>
      </div>

      {loading && <p className="text-[var(--neon-blue)] font-mono animate-pulse z-10">Loading ranking data...</p>}
      {error && <p className="text-red-400 z-10 bg-red-900/30 p-2 rounded border border-red-800">{error}</p>}

      {!loading && !error && (
        <div className="glass-panel w-full max-w-4xl z-10 border-t-[var(--neon-blue)] border-t-2">
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-gray-800 text-gray-400 text-sm uppercase tracking-widest">
                  <th className="p-4 font-semibold">Rank</th>
                  <th className="p-4 font-semibold">Company Name</th>
                  <th className="p-4 font-semibold text-right">Company Value</th>
                  <th className="p-4 font-semibold text-center">Compute Level</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => (
                  <tr key={entry.rank} className="border-b border-gray-800/50 hover:bg-[var(--neon-blue)]/10 transition-colors">
                    <td className="p-4 text-[var(--neon-blue)] font-bold">#{entry.rank}</td>
                    <td className="p-4 text-white font-medium">{entry.company_name}</td>
                    <td className="p-4 text-white text-right font-mono">${entry.company_value.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                    <td className="p-4 text-[var(--neon-purple)] font-bold text-center">Lv. {entry.upgrade_level}</td>
                  </tr>
                ))}
                {entries.length === 0 && (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-gray-500 font-light">No active companies found on the network.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  );
}
