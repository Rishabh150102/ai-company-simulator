import { Company } from '@/lib/types';

export function ActionButtons({ onAction, loading, company }: { onAction: (type: string) => void, loading: boolean, company: Company | null }) {
  const upgradeCost = 5000 * (company?.upgrade_level || 1);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 w-full max-w-4xl">
      <button 
        onClick={() => onAction('hire_intern')} 
        disabled={loading || (company?.cash ?? 0) < 100}
        className="group relative flex flex-col items-start p-4 bg-transparent border border-gray-700 hover:border-[var(--neon-blue)] rounded-lg transition-all disabled:opacity-50 disabled:hover:border-gray-700 text-left overflow-hidden"
      >
        <span className="text-[var(--neon-blue)] font-bold text-lg">Hire Data Labeler</span>
        <span className="text-gray-400 text-sm mb-2">Cost: $100 | +$1/min</span>
        <div className="absolute inset-0 bg-[var(--neon-blue)] opacity-0 group-hover:opacity-10 transition-opacity"></div>
      </button>
      
      <button 
        onClick={() => onAction('hire_junior')} 
        disabled={loading || (company?.cash ?? 0) < 500}
        className="group relative flex flex-col items-start p-4 bg-transparent border border-gray-700 hover:border-[var(--neon-green)] rounded-lg transition-all disabled:opacity-50 disabled:hover:border-gray-700 text-left overflow-hidden"
      >
        <span className="text-[var(--neon-green)] font-bold text-lg">Hire Prompt Engineer</span>
        <span className="text-gray-400 text-sm mb-2">Cost: $500 | +$5/min</span>
        <div className="absolute inset-0 bg-[var(--neon-green)] opacity-0 group-hover:opacity-10 transition-opacity"></div>
      </button>
      
      <button 
        onClick={() => onAction('hire_senior')} 
        disabled={loading || (company?.cash ?? 0) < 2000}
        className="group relative flex flex-col items-start p-4 bg-transparent border border-gray-700 hover:border-[var(--neon-purple)] rounded-lg transition-all disabled:opacity-50 disabled:hover:border-gray-700 text-left overflow-hidden"
      >
        <span className="text-[var(--neon-purple)] font-bold text-lg">Hire AI Researcher</span>
        <span className="text-gray-400 text-sm mb-2">Cost: $2,000 | +$15/min</span>
        <div className="absolute inset-0 bg-[var(--neon-purple)] opacity-0 group-hover:opacity-10 transition-opacity"></div>
      </button>
      
      <button 
        onClick={() => onAction('buy_upgrade')} 
        disabled={loading || (company?.cash ?? 0) < upgradeCost}
        className="group relative flex flex-col items-start p-4 bg-[rgba(176,38,255,0.1)] border border-[var(--neon-purple)] hover:bg-[var(--neon-purple)] hover:text-black rounded-lg transition-all disabled:opacity-50 disabled:hover:bg-[rgba(176,38,255,0.1)] disabled:hover:text-white text-left overflow-hidden"
      >
        <span className="font-bold text-lg">Upgrade Compute Cluster</span>
        <span className="text-sm mb-2 opacity-80">Cost: ${upgradeCost.toLocaleString()} | +0.5x Global Multiplier</span>
      </button>
    </div>
  );
}
