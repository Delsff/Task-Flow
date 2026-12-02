import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Plus } from 'lucide-react';
import type { CreateTaskDto, PriorityType } from '../../types/task';
import TagInput from './TagInput';

interface Props {
  onSubmit: (dto: CreateTaskDto) => Promise<void>;
}

export default function TaskForm({ onSubmit }: Props) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [priority, setPriority] = useState<PriorityType>('MEDIUM');
  const [dueDate, setDueDate] = useState('');
  const [showDetails, setShowDetails] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || submitting) return;
    setSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        priority,
        dueDate: dueDate || undefined,
        description: description.trim() || undefined,
        tags: tags.length > 0 ? tags : undefined,
      });
      setTitle('');
      setDescription('');
      setTags([]);
      setDueDate('');
      setShowDetails(false);
    } finally {
      setSubmitting(false);
    }
  };

  const field =
    'rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500';

  const hasDetails = description.trim().length > 0 || tags.length > 0;

  return (
    <form onSubmit={handleSubmit} className='mb-6'>
      <div className='flex flex-col gap-3 lg:flex-row'>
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
          type='button'
          onClick={() => setShowDetails((prev) => !prev)}
          aria-expanded={showDetails}
          aria-controls='task-details'
          className={`relative flex cursor-pointer items-center justify-center gap-1.5 rounded-2xl border px-4 py-3 text-sm font-medium shadow-sm transition-colors ${
            showDetails
              ? 'border-indigo-200 bg-indigo-50 text-indigo-600'
              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
          }`}
        >
          Details
          <ChevronDown
            size={16}
            className={`transition-transform ${showDetails ? 'rotate-180' : ''}`}
          />
          {!showDetails && hasDetails && (
            <span className='absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-indigo-500 ring-2 ring-white' />
          )}
        </button>
        <button
          type='submit'
          disabled={submitting || !title.trim()}
          className='flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3 font-medium text-white shadow-md shadow-indigo-200 transition-all hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50'
        >
          <Plus size={20} />
          Add Task
        </button>
      </div>
      <AnimatePresence initial={false}>
        {showDetails && (
          <motion.div
            id='task-details'
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className='overflow-hidden'
          >
            <div className='mt-3 space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm'>
              <div>
                <label
                  htmlFor='new-description'
                  className='mb-1 block text-xs font-semibold text-slate-500'
                >
                  Description
                </label>
                <textarea
                  id='new-description'
                  rows={3}
                  maxLength={1000}
                  placeholder='What needs to be done?'
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className='w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500'
                />
                <p className='mt-1 text-right text-[11px] text-slate-400'>
                  {description.length}/1000
                </p>
              </div>
              <div>
                <span className='mb-1 block text-xs font-semibold text-slate-500'>Tags</span>
                <TagInput value={tags} onChange={setTags} />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  );
}
