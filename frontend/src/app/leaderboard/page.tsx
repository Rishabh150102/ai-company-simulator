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
    <main className="flex min-h-screen flex-col items-center p-8 md:p-24 bg-gray-50">
      <div className="w-full max-w-3xl mb-6 flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Global Leaderboard</h1>
        <Link href="/dashboard" className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
          Back to Dashboard
        </Link>
      </div>

      {loading && <p className="text-gray-500">Loading leaderboard...</p>}
      {error && <p className="text-red-500">{error}</p>}

      {!loading && !error && (
        <div className="w-full max-w-3xl bg-white shadow-sm rounded border overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-100 border-b">
                <th className="p-4 font-semibold text-gray-700">Rank</th>
                <th className="p-4 font-semibold text-gray-700">Company Name</th>
                <th className="p-4 font-semibold text-gray-700 text-right">Company Value</th>
                <th className="p-4 font-semibold text-gray-700 text-center">Upgrade Level</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr key={entry.rank} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="p-4 text-gray-800 font-bold">#{entry.rank}</td>
                  <td className="p-4 text-gray-800">{entry.company_name}</td>
                  <td className="p-4 text-gray-800 text-right font-mono">${entry.company_value.toFixed(2)}</td>
                  <td className="p-4 text-gray-800 text-center">{entry.upgrade_level}</td>
                </tr>
              ))}
              {entries.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-4 text-center text-gray-500">No companies found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
