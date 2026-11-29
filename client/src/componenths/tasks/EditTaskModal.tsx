import React, { useEffect, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import type { PriorityType, StatusType, Task, UpdateTaskDto } from '../../types/task';
import { getErrorMessage } from '../../utils/errors';
import TagInput from './TagInput';

interface Props {
  task: Task;
  onSave: (patch: UpdateTaskDto) => Promise<void>;
  onClose: () => void;
}

const fieldClass =
  'w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500';
const labelClass = 'mb-1 block text-xs font-semibold text-slate-500';

export default function EditTaskModal({ task, onSave, onClose }: Props) {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description ?? '');
  const [status, setStatus] = useState<StatusType>(task.status);
  const [priority, setPriority] = useState<PriorityType>(task.priority);
  const [dueDate, setDueDate] = useState(task.dueDate ? task.dueDate.slice(0, 10) : '');
  const [tags, setTags] = useState<string[]>(task.tags ?? []);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEscape);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [onClose]);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving || !title.trim()) return;
    setSaving(true);
    setError('');
    try {
      await onSave({
        title: title.trim(),
        description: description.trim(),
        status,
        priority,
        dueDate: dueDate || null,
        tags,
      });
      onClose();
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  };
  return (
    <div
      className='fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-0 backdrop-blur-sm sm:items-center sm:p-4'
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={handleSubmit}
        role='dialog'
        aria-modal='true'
        aria-labelledby='edit-task-title'
        className='max-h-[92vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-t-3xl bg-white p-6 shadow-xl sm:rounded-3xl'
      >
        <div className='flex items-center justify-between'>
          <h2 id='edit-task-title' className='text-lg font-bold text-slate-900'>
            Edit task
          </h2>
          <button
            type='button'
            onClick={onClose}
            aria-label='Close'
            className='cursor-pointer rounded-lg p-1 text-slate-400 hover:text-slate-600'
          >
            <X size={22} />
          </button>
        </div>
        <div>
          <label htmlFor='edit-title' className={labelClass}>
            Title
          </label>
          <input
            id='edit-title'
            autoFocus
            required
            maxLength={200}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor='edit-description' className={labelClass}>
            Description
          </label>
          <textarea
            id='edit-description'
            rows={4}
            maxLength={1000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={`${fieldClass} resize-none`}
          />
          <p className='mt-1 text-right text-[11px] text-slate-400'>{description.length}/1000</p>
        </div>
        <div className='grid grid-cols-1 gap-4 sm:grid-cols-3'>
          <div>
            <label htmlFor='edit-status' className={labelClass}>
              Status
            </label>
            <select
              id='edit-status'
              value={status}
              onChange={(e) => setStatus(e.target.value as StatusType)}
              className={fieldClass}
            >
              <option value='pending'>Pending</option>
              <option value='in-progress'>In progress</option>
              <option value='completed'>Completed</option>
            </select>
          </div>
          <div>
            <label htmlFor='edit-priority' className={labelClass}>
              Priority
            </label>
            <select
              id='edit-priority'
              value={priority}
              onChange={(e) => setPriority(e.target.value as PriorityType)}
              className={fieldClass}
            >
              <option value='LOW'>Low</option>
              <option value='MEDIUM'>Medium</option>
              <option value='HIGH'>High</option>
            </select>
          </div>
          <div>
            <label htmlFor='edit-due' className={labelClass}>
              Due date
            </label>
            <input
              id='edit-due'
              type='date'
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className={fieldClass}
            />
          </div>
        </div>
        <div>
          <span className={labelClass}>Tags</span>
          <TagInput value={tags} onChange={setTags} />
        </div>
        {error && (
          <p
            role='alert'
            className='rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600'
          >
            {error}
          </p>
        )}
        <div className='flex justify-end gap-3 pt-2'>
          <button
            type='button'
            onClick={onClose}
            className='cursor-pointer rounded-xl px-5 py-2.5 text-sm font-medium text-slate-500 hover:bg-slate-100'
          >
            Cancel
          </button>
          <button
            type='submit'
            disabled={saving || !title.trim()}
            className='flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60'
          >
            {saving && <Loader2 size={16} className='animate-spin' />}
            Save
          </button>
        </div>
      </form>
    </div>
  );
}
