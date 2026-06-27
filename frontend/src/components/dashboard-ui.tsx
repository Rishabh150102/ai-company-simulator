import { Company } from '@/lib/types';

export function DashboardUI({ company }: { company: Company | null }) {
  if (!company) return null;
  
  const multiplier = 1.0 + ((company.upgrade_level - 1) * 0.5);
  const revenuePerMinute = (company.interns * 1 + company.juniors * 5 + company.seniors * 15) * multiplier;

  return (
    <div className="p-6 border rounded shadow-sm w-full max-w-2xl bg-white text-black">
      <h2 className="text-2xl font-bold mb-4">{company.company_name}</h2>
      
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="p-4 bg-green-50 rounded">
          <p className="text-sm text-gray-600">Cash</p>
          <p className="text-2xl font-bold text-green-700">${company.cash?.toFixed(2)}</p>
        </div>
        <div className="p-4 bg-blue-50 rounded">
          <p className="text-sm text-gray-600">Company Value</p>
          <p className="text-2xl font-bold text-blue-700">${company.company_value?.toFixed(2)}</p>
        </div>
        <div className="p-4 bg-yellow-50 rounded">
          <p className="text-sm text-gray-600">Revenue / Minute</p>
          <p className="text-xl font-bold text-yellow-700">${revenuePerMinute.toFixed(2)}/min</p>
        </div>
        <div className="p-4 bg-purple-50 rounded">
          <p className="text-sm text-gray-600">Upgrade Multiplier</p>
          <p className="text-xl font-bold text-purple-700">{multiplier.toFixed(2)}x (Lvl {company.upgrade_level})</p>
        </div>
      </div>

      <h3 className="text-xl font-semibold mb-2">Employees</h3>
      <div className="grid grid-cols-3 gap-4">
        <div className="p-3 border rounded text-center">
          <p className="text-sm text-gray-600">Interns</p>
          <p className="text-lg font-bold">{company.interns}</p>
        </div>
        <div className="p-3 border rounded text-center">
          <p className="text-sm text-gray-600">Juniors</p>
          <p className="text-lg font-bold">{company.juniors}</p>
        </div>
        <div className="p-3 border rounded text-center">
          <p className="text-sm text-gray-600">Seniors</p>
          <p className="text-lg font-bold">{company.seniors}</p>
        </div>
      </div>
    </div>
  );
}
