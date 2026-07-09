'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let result;
      if (isSignUp) {
        result = await supabase.auth.signUp({ email, password });
      } else {
        result = await supabase.auth.signInWithPassword({ email, password });
      }

      if (result.error) throw result.error;

      if (result.data.session) {
        // Successfully logged in (or signed up with email confirmation disabled)
        router.push('/');
      } else if (isSignUp) {
        // Signed up, but email confirmation is enabled in Supabase
        setError('Check your email for the confirmation link.');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-[var(--neon-green)] rounded-full mix-blend-screen filter blur-[100px] opacity-10 animate-pulse-slow"></div>
      <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-[var(--neon-blue)] rounded-full mix-blend-screen filter blur-[100px] opacity-10 animate-pulse-slow" style={{ animationDelay: '1.5s' }}></div>

      <div className="glass-panel p-6 sm:p-10 z-10 w-full max-w-sm flex flex-col items-center text-center shadow-2xl border-t-[var(--neon-green)] border-t-2 relative">
        <h1 className="text-2xl md:text-3xl font-bold mb-6 display-font bg-clip-text text-transparent bg-gradient-to-r from-[var(--neon-green)] to-[var(--neon-blue)]">
          {isSignUp ? 'Initialize Access' : 'System Login'}
        </h1>

        <form onSubmit={handleAuth} className="flex flex-col gap-5 w-full text-left">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--neon-green)] mb-2">Network Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-black/50 border border-gray-700 p-4 rounded-lg text-white focus:outline-none focus:border-[var(--neon-green)] focus:ring-1 focus:ring-[var(--neon-green)] transition-all min-h-[44px]"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--neon-green)] mb-2">Access Key</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-black/50 border border-gray-700 p-4 rounded-lg text-white focus:outline-none focus:border-[var(--neon-green)] focus:ring-1 focus:ring-[var(--neon-green)] transition-all min-h-[44px]"
              required
            />
          </div>

          {error && <p className="text-red-400 text-sm bg-red-900/30 p-2 rounded border border-red-800 break-words">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="group relative w-full px-4 py-4 min-h-[44px] mt-2 bg-transparent border-2 border-[var(--neon-green)] text-[var(--neon-green)] font-bold rounded-lg overflow-hidden transition-all hover:bg-[var(--neon-green)] hover:text-black hover:shadow-[0_0_20px_var(--neon-green)] disabled:border-gray-600 disabled:text-gray-600 disabled:hover:bg-transparent disabled:hover:shadow-none"
          >
            <span className="relative z-10">{loading ? 'AUTHENTICATING...' : (isSignUp ? 'AUTHORIZE SIGN UP' : 'ESTABLISH CONNECTION')}</span>
          </button>
        </form>

        <p className="mt-6 text-sm text-center text-gray-400 font-light">
          {isSignUp ? 'Already registered?' : "Need network access?"}{' '}
          <button
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-[var(--neon-green)] hover:text-white transition-colors"
          >
            {isSignUp ? 'Login' : 'Sign Up'}
          </button>
        </p>
      </div>
    </main>
  );
}
