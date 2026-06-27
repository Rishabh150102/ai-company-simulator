import { Company } from '@/lib/types';

export function ActionButtons({ onAction, loading, company }: { onAction: (type: string) => void, loading: boolean, company: Company | null }) {
  const upgradeCost = 5000 * (company?.upgrade_level || 1);

  return (
    <div className="flex flex-wrap gap-4 mt-6 w-full max-w-2xl">
      <button 
        onClick={() => onAction('hire_intern')} 
        disabled={loading || (company?.cash ?? 0) < 100}
        className="flex-1 px-4 py-3 bg-gray-100 hover:bg-gray-200 text-black border rounded disabled:opacity-50 font-medium"
      >
        Hire Intern ($100)
      </button>
      <button 
        onClick={() => onAction('hire_junior')} 
        disabled={loading || (company?.cash ?? 0) < 500}
        className="flex-1 px-4 py-3 bg-gray-100 hover:bg-gray-200 text-black border rounded disabled:opacity-50 font-medium"
      >
        Hire Junior ($500)
      </button>
      <button 
        onClick={() => onAction('hire_senior')} 
        disabled={loading || (company?.cash ?? 0) < 2000}
        className="flex-1 px-4 py-3 bg-gray-100 hover:bg-gray-200 text-black border rounded disabled:opacity-50 font-medium"
      >
        Hire Senior ($2000)
      </button>
      <button 
        onClick={() => onAction('buy_upgrade')} 
        disabled={loading || (company?.cash ?? 0) < upgradeCost}
        className="flex-1 px-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded disabled:opacity-50 font-medium"
      >
        Buy Upgrade (${upgradeCost})
      </button>
    </div>
  );
}
