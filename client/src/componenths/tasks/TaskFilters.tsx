import type { StatusType } from '../../types/task';

export type FilterValue = 'all' | StatusType;

const OPTIONS: { value: FilterValue; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'in-progress', label: 'In progress' },
  { value: 'completed', label: 'Completed' },
];

interface Props {
  value: FilterValue;
  onChange: (value: FilterValue) => void;
  counts: Record<FilterValue, number>;
}

export default function TaskFilters({ value, onChange, counts }: Props) {
  return (
    <div
      role='tablist'
      aria-label='Filter tasks'
      className='flex w-full gap-1 overflow-x-auto rounded-xl bg-slate-200/60 p-1 text-xs font-medium sm:w-auto sm:text-sm'
    >
      {OPTIONS.map((option) => {
        const active = value === option.value;
        return (
          <button
            key={option.value}
            role='tab'
            aria-selected={active}
            onClick={() => onChange(option.value)}
            className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 transition-all sm:flex-none sm:px-4 ${
              active ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {option.label}
            <span
              className={`rounded-md px-1.5 text-[10px] font-semibold ${
                active ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-200 text-slate-500'
              }`}
            >
              {counts[option.value]}
            </span>
          </button>
        );
      })}
    </div>
  );
}
