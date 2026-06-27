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
      <main className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-gray-500">Loading dashboard...</p>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen flex-col items-center p-8 md:p-24 bg-gray-50">
      <div className="w-full max-w-2xl flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <div className="flex gap-2">
          <Link href="/leaderboard" className="text-sm px-3 py-1 bg-blue-100 hover:bg-blue-200 text-blue-800 rounded">
            Leaderboard
          </Link>
          <button 
            onClick={() => { loadCompany(); setError(''); }}
            className="text-sm px-3 py-1 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded"
          >
            Refresh
          </button>
          <button 
            onClick={async () => { await supabase.auth.signOut(); router.push('/login'); }}
            className="text-sm px-3 py-1 bg-red-100 hover:bg-red-200 text-red-800 rounded"
          >
            Logout
          </button>
        </div>
      </div>
      
      {error && (
        <div className="w-full max-w-2xl mb-4 p-4 bg-red-100 text-red-700 rounded border border-red-200">
          {error}
        </div>
      )}

      <DashboardUI company={company} />
      <ActionButtons onAction={handleAction} loading={actionLoading} company={company} />
    </main>
  );
}
