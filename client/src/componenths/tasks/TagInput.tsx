import React, { useState } from 'react';
import { X } from 'lucide-react';

interface Props {
  value: string[];
  onChange: (tags: string[]) => void;
  max?: number;
}

export default function TagInput({ value, onChange, max = 5 }: Props) {
  const [input, setInput] = useState('');
  const addTag = (raw: string) => {
    const tag = raw.trim().toLowerCase().replace(/^#/, '');
    if (!tag || tag.length > 20 || value.includes(tag) || value.length >= max) return;
    onChange([...value, tag]);
  };
  const commit = () => {
    addTag(input);
    setInput('');
  };
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      commit();
    } else if (e.key === 'Backspace' && !input && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  };
  return (
    <div className='flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 focus-within:ring-2 focus-within:ring-indigo-500'>
      {value.map((tag) => (
        <span
          key={tag}
          className='flex items-center gap-1 rounded-lg bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-600'
        >
          #{tag}
          <button
            type='button'
            onClick={() => onChange(value.filter((t) => t !== tag))}
            aria-label={`Remove tag ${tag}`}
            className='cursor-pointer text-indigo-400 hover:text-indigo-700'
          >
            <X size={12} />
          </button>
        </span>
      ))}
      {value.length < max && (
        <input
          type='text'
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={commit}
          maxLength={20}
          placeholder={value.length === 0 ? 'Add tags (Enter or comma)' : ''}
          aria-label='Add tag'
          className='min-w-24 flex-1 bg-transparent py-0.5 text-sm focus:outline-none'
        />
      )}
    </div>
  );
}
