'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { fetchAPI } from '@/lib/api';
import { Company } from '@/lib/types';
import { supabase } from '@/lib/supabase';
import { DashboardUI } from '@/components/dashboard-ui';
import { ActionButtons } from '@/components/action-buttons';

export default function Dashboard() {
  const router = useRouter();
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');

  const loadCompany = async () => {
    try {
      const data = await fetchAPI('/companies/me');
      setCompany(data);
    } catch {
      // If no company, go to home to create one
      router.push('/');
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    loadCompany();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // Local Cash Ticker
  useEffect(() => {
    if (!company) return;

    const multiplier = 1.0 + ((company.upgrade_level - 1) * 0.5);
    const revPerMin = (company.interns * 1 + company.juniors * 5 + company.seniors * 15) * multiplier;
    if (revPerMin <= 0) return;

    const revPerSec = revPerMin / 60;

    const intervalId = setInterval(() => {
      setCompany(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          cash: prev.cash + revPerSec,
          company_value: prev.company_value + revPerSec
        };
      });
    }, 1000);

    return () => clearInterval(intervalId);
  }, [
    company?.last_updated,
    company?.interns,
    company?.juniors,
    company?.seniors,
    company?.upgrade_level
  ]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleAction = async (actionType: string) => {
    setError('');
    setActionLoading(true);
    try {
      await fetchAPI('/companies/me/transaction', {
        method: 'POST',
        body: JSON.stringify({ action_type: actionType }),
      });
      // Refresh company state
      await loadCompany();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Transaction failed');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center relative overflow-hidden">
        {/* Background Decorative Elements */}
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-[var(--neon-green)] rounded-full mix-blend-screen filter blur-[100px] opacity-10 animate-pulse-slow"></div>
        <p className="text-[var(--neon-green)] font-mono animate-pulse">Initializing System...</p>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen flex-col items-center p-6 md:p-12 relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-[var(--neon-blue)] rounded-full mix-blend-screen filter blur-[120px] opacity-10 animate-pulse-slow"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-[var(--neon-purple)] rounded-full mix-blend-screen filter blur-[120px] opacity-10 animate-pulse-slow" style={{ animationDelay: '2s' }}></div>

      <div className="w-full max-w-4xl flex flex-col md:flex-row justify-between items-center gap-y-4 mb-8 z-10">
        <h1 className="text-4xl font-bold display-font bg-clip-text text-transparent bg-gradient-to-r from-[var(--neon-blue)] to-[var(--neon-purple)] text-center md:text-left">
          Operations
        </h1>
        <div className="flex flex-wrap justify-center md:justify-end gap-3 w-full md:w-auto">
          <Link href="/leaderboard" className="text-xs font-bold uppercase tracking-wider px-4 py-2 border border-[var(--neon-blue)] text-[var(--neon-blue)] hover:bg-[var(--neon-blue)] hover:text-black transition-colors rounded">
            Leaderboard
          </Link>
          <button 
            onClick={() => { loadCompany(); setError(''); }}
            className="text-xs font-bold uppercase tracking-wider px-4 py-2 border border-gray-600 text-gray-300 hover:border-white hover:text-white transition-colors rounded"
          >
            Sync State
          </button>
          <button 
            onClick={async () => { await supabase.auth.signOut(); router.push('/login'); }}
            className="text-xs font-bold uppercase tracking-wider px-4 py-2 border border-red-500 text-red-500 hover:bg-red-500 hover:text-white transition-colors rounded"
          >
            Disconnect
          </button>
        </div>
      </div>
      
      {error && (
        <div className="w-full max-w-4xl mb-6 p-4 bg-red-900/40 text-red-400 rounded border border-red-700 z-10">
          <span className="font-bold">SYSTEM ERROR:</span> {error}
        </div>
      )}

      <div className="z-10 w-full max-w-4xl flex flex-col items-center">
        <DashboardUI company={company} />
        <ActionButtons onAction={handleAction} loading={actionLoading} company={company} />
      </div>
    </main>
  );
}
