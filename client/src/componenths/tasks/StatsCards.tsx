import { CheckCircle2, Circle, LayoutDashboard, type LucideIcon } from 'lucide-react';
import type { TaskStats } from '../../types/task';

interface Props {
  stats: TaskStats;
}

interface Stat {
  label: string;
  value: number;
  icon: LucideIcon;
  iconStyle: string;
  className?: string;
}

export default function StatsCards({ stats }: Props) {
  const { total, completed, pending } = stats;
  const progress = total === 0 ? 0 : Math.round((completed / total) * 100);

  const cards: Stat[] = [
    {
      label: 'Total Tasks',
      value: total,
      icon: LayoutDashboard,
      iconStyle: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Completed',
      value: completed,
      icon: CheckCircle2,
      iconStyle: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Pending',
      value: pending,
      icon: Circle,
      iconStyle: 'bg-amber-50 text-amber-600',
      className: 'sm:col-span-2 md:col-span-1',
    },
  ];
  return (
    <section className='mb-8'>
      <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 md:grid-cols-3'>
        {cards.map(({ label, value, icon: Icon, iconStyle, className = '' }) => (
          <div
            key={label}
            className={`flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 ${className}`}
          >
            <div>
              <p className='text-xs font-medium text-slate-400 sm:text-sm'>{label}</p>
              <p className='mt-1 text-2xl font-bold text-slate-900 sm:text-3xl'>{value}</p>
            </div>
            <div className={`rounded-xl p-3 ${iconStyle}`}>
              <Icon size={24} />
            </div>
          </div>
        ))}
      </div>
      <div className='mt-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm'>
        <div className='mb-2 flex items-center justify-between text-xs font-medium text-slate-500'>
          <span>Overall progress</span>
          <span>{progress}%</span>
        </div>
        <div
          role='progressbar'
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          className='h-2 overflow-hidden rounded-full bg-slate-100'
        >
          <div
            className='h-full rounded-full bg-emerald-500 transition-all duration-500'
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </section>
  );
}
