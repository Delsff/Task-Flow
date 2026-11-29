import type { TagCount } from '../../types/task';

interface Props {
  tags: TagCount[];
  active?: string;
  onChange: (tag?: string) => void;
}

export default function TagFilter({ tags, active, onChange }: Props) {
  if (tags.length === 0) return null;
  return (
    <div className='mb-4 flex flex-wrap items-center gap-2' aria-label='Filter by tag'>
      {tags.map(({ tag, count }) => {
        const selected = active === tag;
        return (
          <button
            key={tag}
            onClick={() => onChange(selected ? undefined : tag)}
            aria-pressed={selected}
            className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
              selected
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-slate-500 ring-1 ring-slate-200 hover:text-indigo-600'
            }`}
          >
            #{tag} <span className='opacity-60'>{count}</span>
          </button>
        );
      })}
      {active && (
        <button
          onClick={() => onChange(undefined)}
          className='cursor-pointer text-xs text-indigo-600 hover:underline'
        >
          Clear
        </button>
      )}
    </div>
  );
}
