import { Company } from '@/lib/types';

export function DashboardUI({ company }: { company: Company | null }) {
  if (!company) return null;
  
  const multiplier = 1.0 + ((company.upgrade_level - 1) * 0.5);
  const revenuePerMinute = (company.interns * 1 + company.juniors * 5 + company.seniors * 15) * multiplier;

  return (
    <div className="glass-panel p-4 sm:p-8 w-full max-w-4xl text-white relative overflow-hidden">
      {/* Decorative top border */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[var(--neon-blue)] via-[var(--neon-green)] to-[var(--neon-purple)]"></div>
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 border-b border-gray-800 pb-4 gap-y-4">
        <div className="w-full sm:w-auto text-center sm:text-left">
          <h2 className="text-sm uppercase tracking-widest text-gray-400 font-semibold mb-1">Company Profile</h2>
          <h1 className="text-2xl sm:text-3xl font-bold display-font text-white break-words">{company.company_name}</h1>
        </div>
        <div className="w-full sm:w-auto text-center sm:text-right bg-gray-900/50 sm:bg-transparent p-3 sm:p-0 rounded border border-gray-800 sm:border-transparent">
          <p className="text-xs sm:text-sm text-[var(--neon-purple)] uppercase tracking-wider mb-1">Compute Cluster Level</p>
          <p className="text-xl sm:text-2xl font-bold text-white">Lv. {company.upgrade_level} <span className="text-gray-500 text-base sm:text-lg">({multiplier.toFixed(2)}x)</span></p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mb-8">
        <div className="p-4 sm:p-6 bg-black/40 border border-[var(--neon-green)]/30 rounded-lg relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-16 h-16 bg-[var(--neon-green)] opacity-5 rounded-bl-full group-hover:scale-150 transition-transform duration-500"></div>
          <p className="text-xs uppercase tracking-widest text-[var(--neon-green)] mb-2 font-semibold">Liquid Capital</p>
          <p className="text-3xl md:text-4xl font-bold text-white font-mono truncate" title={`$${company.cash?.toFixed(2)}`}>${company.cash?.toFixed(2)}</p>
        </div>
        
        <div className="p-4 sm:p-6 bg-black/40 border border-[var(--neon-blue)]/30 rounded-lg relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-16 h-16 bg-[var(--neon-blue)] opacity-5 rounded-bl-full group-hover:scale-150 transition-transform duration-500"></div>
          <p className="text-xs uppercase tracking-widest text-[var(--neon-blue)] mb-2 font-semibold">Total Valuation</p>
          <p className="text-3xl md:text-4xl font-bold text-white font-mono truncate" title={`$${company.company_value?.toFixed(2)}`}>${company.company_value?.toFixed(2)}</p>
        </div>
        
        <div className="p-4 sm:p-6 bg-black/40 border border-gray-800 rounded-lg md:col-span-2 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-y-3">
          <div>
            <p className="text-xs uppercase tracking-widest text-gray-400 mb-1 font-semibold">System Revenue Rate</p>
            <p className="text-xl sm:text-2xl font-bold text-yellow-400 font-mono truncate">${revenuePerMinute.toFixed(2)} <span className="text-sm text-gray-500">/ min</span></p>
          </div>
          <div className="h-2 w-full sm:w-1/2 bg-gray-900 rounded-full overflow-hidden">
             <div className="h-full bg-gradient-to-r from-yellow-600 to-yellow-400 w-full animate-pulse"></div>
          </div>
        </div>
      </div>

      <h3 className="text-sm uppercase tracking-widest text-gray-400 font-semibold mb-4 text-center sm:text-left">Active Operations</h3>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="p-4 bg-black/30 border border-gray-800 rounded-lg text-center hover:border-[var(--neon-blue)]/50 transition-colors">
          <p className="text-xs uppercase tracking-wider text-gray-400 mb-1">Data Labelers</p>
          <p className="text-2xl sm:text-3xl font-bold text-[var(--neon-blue)] font-mono">{company.interns}</p>
        </div>
        <div className="p-4 bg-black/30 border border-gray-800 rounded-lg text-center hover:border-[var(--neon-green)]/50 transition-colors">
          <p className="text-xs uppercase tracking-wider text-gray-400 mb-1">Prompt Engineers</p>
          <p className="text-2xl sm:text-3xl font-bold text-[var(--neon-green)] font-mono">{company.juniors}</p>
        </div>
        <div className="p-4 bg-black/30 border border-gray-800 rounded-lg text-center hover:border-[var(--neon-purple)]/50 transition-colors">
          <p className="text-xs uppercase tracking-wider text-gray-400 mb-1">AI Researchers</p>
          <p className="text-2xl sm:text-3xl font-bold text-[var(--neon-purple)] font-mono">{company.seniors}</p>
        </div>
      </div>
    </div>
  );
}
