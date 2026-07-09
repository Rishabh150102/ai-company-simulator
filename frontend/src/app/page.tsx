'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { fetchAPI } from '@/lib/api';

export default function Home() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [companyName, setCompanyName] = useState('');
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        router.push('/login');
        return;
      }
      
      fetchAPI('/companies/me')
        .then(() => {
          router.push('/dashboard');
        })
        .catch((err) => {
          console.error("Auth Error Detail:", err);
          setLoading(false);
        });
    });
  }, [router]);

  const handleCreateCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setCreating(true);

    try {
      await fetchAPI('/companies', {
        method: 'POST',
        body: JSON.stringify({ company_name: companyName }),
      });
      router.push('/dashboard');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create company');
      setCreating(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p>Loading...</p>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[var(--neon-blue)] rounded-full mix-blend-screen filter blur-[100px] opacity-10 animate-pulse-slow"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[var(--neon-purple)] rounded-full mix-blend-screen filter blur-[100px] opacity-10 animate-pulse-slow" style={{ animationDelay: '1.5s' }}></div>

      <div className="glass-panel p-6 sm:p-10 z-10 w-full max-w-lg flex flex-col items-center text-center shadow-2xl border-t-[var(--neon-blue)] border-t-2 relative">
        <h1 className="text-4xl md:text-5xl font-bold mb-4 display-font bg-clip-text text-transparent bg-gradient-to-r from-[var(--neon-blue)] to-[var(--neon-purple)]">
          AI Startup<br />Simulator
        </h1>
        <p className="mb-8 text-sm md:text-base text-gray-400 font-light">Train models, hire researchers, and dominate the global compute leaderboard.</p>
        
        <form onSubmit={handleCreateCompany} className="flex flex-col gap-5 w-full">
          <div className="text-left relative">
            <label htmlFor="companyName" className="block text-xs font-semibold uppercase tracking-wider text-[var(--neon-blue)] mb-2">Initialize Startup</label>
            <input 
              id="companyName"
              type="text" 
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="w-full bg-black/50 border border-gray-700 p-4 rounded-lg text-white focus:outline-none focus:border-[var(--neon-blue)] focus:ring-1 focus:ring-[var(--neon-blue)] transition-all min-h-[44px]"
              placeholder="e.g. NeuralDynamics"
              required
            />
          </div>
          
          {error && <p className="text-red-400 text-sm bg-red-900/30 p-2 rounded border border-red-800 break-words">{error}</p>}
          
          <button 
            type="submit" 
            disabled={creating || !companyName}
            className="group relative w-full px-4 py-4 min-h-[44px] bg-transparent border-2 border-[var(--neon-blue)] text-[var(--neon-blue)] font-bold rounded-lg overflow-hidden transition-all hover:bg-[var(--neon-blue)] hover:text-black hover:shadow-[0_0_20px_var(--neon-blue)] disabled:border-gray-600 disabled:text-gray-600 disabled:hover:bg-transparent disabled:hover:shadow-none"
          >
            <span className="relative z-10">{creating ? 'INITIALIZING...' : 'BOOTSTRAP COMPANY'}</span>
          </button>
        </form>
      </div>
    </main>
  );
}
