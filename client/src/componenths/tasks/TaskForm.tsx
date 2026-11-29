import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import type { CreateTaskDto, PriorityType } from '../../types/task';

interface Props {
  onSubmit: (dto: CreateTaskDto) => Promise<void>;
}

export default function TaskForm({ onSubmit }: Props) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<PriorityType>('MEDIUM');
  const [dueDate, setDueDate] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || submitting) return;
    setSubmitting(true);
    try {
      await onSubmit({ title: title.trim(), priority, dueDate: dueDate || undefined });
      setTitle('');
      setDueDate('');
    } finally {
      setSubmitting(false);
    }
  };
  const field =
    'rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500';
  return (
    <form onSubmit={handleSubmit} className='mb-6 flex flex-col gap-3 lg:flex-row'>
      <input
        type='text'
        placeholder='+ Add a new task...'
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        maxLength={200}
        className={`${field} flex-1`}
      />
      <select
        value={priority}
        onChange={(e) => setPriority(e.target.value as PriorityType)}
        className={field}
        aria-label='Priority'
      >
        <option value='LOW'>Low</option>
        <option value='MEDIUM'>Medium</option>
        <option value='HIGH'>High</option>
      </select>
      <input
        type='date'
        value={dueDate}
        onChange={(e) => setDueDate(e.target.value)}
        className={field}
        aria-label='Due date'
      />
      <button
        type='submit'
        disabled={submitting || !title.trim()}
        className='flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3 font-medium text-white shadow-md shadow-indigo-200 transition-all hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50'
      >
        <Plus size={20} />
        Add Task
      </button>
    </form>
  );
}
