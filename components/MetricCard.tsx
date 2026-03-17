
import React from 'react';

interface MetricCardProps {
  label: string;
  value: string;
  unit: string;
  status?: 'normal' | 'warning' | 'critical';
  reference?: string;
}

const MetricCard: React.FC<MetricCardProps> = ({ label, value, unit, status = 'normal', reference }) => {
  const statusColors = {
    normal: 'bg-white border-slate-200 text-slate-900',
    warning: 'bg-orange-50 border-orange-200 text-orange-900',
    critical: 'bg-red-50 border-red-200 text-red-900 animate-pulse'
  };

  const badgeColors = {
    normal: 'bg-emerald-100 text-emerald-700',
    warning: 'bg-orange-100 text-orange-700',
    critical: 'bg-red-100 text-red-700'
  };

  const statusLabels = {
    normal: '正常',
    warning: '异常',
    critical: '危急'
  };

  return (
    <div className={`p-4 rounded-xl border-2 transition-all shadow-sm ${statusColors[status]}`}>
      <div className="flex justify-between items-start mb-2">
        <span className="text-xs font-bold uppercase tracking-wider opacity-60">{label}</span>
        <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold uppercase ${badgeColors[status]}`}>
          {statusLabels[status]}
        </span>
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-2xl font-black">{value}</span>
        <span className="text-xs font-medium opacity-70">{unit}</span>
      </div>
      {reference && (
        <div className="mt-2 pt-2 border-t border-current opacity-20 text-[10px]">
          参考值: {reference}
        </div>
      )}
    </div>
  );
};

export default MetricCard;
