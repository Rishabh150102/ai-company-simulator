import Link from 'next/link';

export function Nav() {
  return (
    <nav className="flex gap-4 p-4 border-b">
      <Link href="/">Home</Link>
      <Link href="/dashboard">Dashboard</Link>
      <Link href="/leaderboard">Leaderboard</Link>
    </nav>
  );
}
