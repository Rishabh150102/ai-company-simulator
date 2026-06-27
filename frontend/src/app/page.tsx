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
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <h1 className="text-4xl font-bold mb-8">AI Company Simulator</h1>
      <p className="mb-8">Build your company, hire employees, and climb the leaderboard.</p>
      
      <form onSubmit={handleCreateCompany} className="flex flex-col gap-4 w-full max-w-sm">
        <div>
          <label htmlFor="companyName" className="block text-sm font-medium mb-1">Company Name</label>
          <input 
            id="companyName"
            type="text" 
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            className="w-full border p-2 rounded text-black"
            placeholder="Enter company name"
            required
          />
        </div>
        
        {error && <p className="text-red-500 text-sm">{error}</p>}
        
        <button 
          type="submit" 
          disabled={creating || !companyName}
          className="w-full px-4 py-2 bg-blue-500 text-white rounded disabled:bg-gray-400"
        >
          {creating ? 'Creating...' : 'Create Company'}
        </button>
      </form>
    </main>
  );
}
