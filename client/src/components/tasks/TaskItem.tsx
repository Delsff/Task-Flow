import { CalendarClock, CheckCircle2, Circle, Pencil, Trash2 } from 'lucide-react';
import type { PriorityType, StatusType, Task } from '../../types/task';
import { isOverdue } from '../../utils/date';
import { useState } from 'react';
import ConfirmDialog from './ConfirmDialog';

const priorityStyles: Record<PriorityType, string> = {
  LOW: 'bg-slate-100 text-slate-500',
  MEDIUM: 'bg-amber-50 text-amber-600',
  HIGH: 'bg-red-50 text-red-600',
};

interface Props {
  task: Task;
  onStatusChange: (task: Task, status: StatusType) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onTagClick?: (tag: string) => void;
}

export default function TaskItem({ task, onStatusChange, onEdit, onDelete, onTagClick }: Props) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const done = task.status === 'completed';
  const overdue = !done && isOverdue(task.dueDate);
  const tags = task.tags ?? [];

  return (
    <div className='flex items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm transition-all hover:shadow-md sm:p-4'>
      <div className='flex min-w-0 items-start gap-3'>
        <button
          onClick={() => onStatusChange(task, done ? 'pending' : 'completed')}
          aria-label={done ? 'Mark as pending' : 'Mark as completed'}
          className='mt-0.5 shrink-0 cursor-pointer text-slate-400 transition-colors hover:text-indigo-600'
        >
          {done ? <CheckCircle2 size={22} className='text-emerald-500' /> : <Circle size={22} />}
        </button>
        <div className='min-w-0'>
          <button
            onClick={() => onEdit(task)}
            className={`block max-w-full cursor-pointer truncate text-left text-sm font-medium sm:text-base ${
              done ? 'text-slate-400 line-through' : 'text-slate-700'
            }`}
          >
            {task.title}
          </button>
          {task.description && (
            <p className='mt-0.5 line-clamp-2 text-xs text-slate-500'>{task.description}</p>
          )}
          <div className='mt-1.5 flex flex-wrap items-center gap-1.5'>
            {task.dueDate && (
              <span
                className={`flex items-center gap-1 text-xs ${overdue ? 'text-red-500' : 'text-slate-400'}`}
              >
                <CalendarClock size={12} />
                {new Date(task.dueDate).toLocaleDateString()}
                {overdue && ' · overdue'}
              </span>
            )}
            {tags.map((tag) => (
              <button
                key={tag}
                onClick={() => onTagClick?.(tag)}
                className='cursor-pointer rounded-md bg-indigo-50 px-1.5 py-0.5 text-[11px] font-medium text-indigo-600 hover:bg-indigo-100'
              >
                #{tag}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className='flex shrink-0 items-center gap-1.5 sm:gap-2'>
        <span
          className={`hidden rounded-lg px-2 py-0.5 text-[11px] font-semibold md:inline ${priorityStyles[task.priority]}`}
        >
          {task.priority}
        </span>
        <select
          value={task.status}
          onChange={(e) => onStatusChange(task, e.target.value as StatusType)}
          aria-label='Task status'
          className='hidden cursor-pointer rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 sm:block'
        >
          <option value='pending'>Pending</option>
          <option value='in-progress'>In progress</option>
          <option value='completed'>Completed</option>
        </select>
        <button
          onClick={() => onEdit(task)}
          aria-label={`Edit task ${task.title}`}
          className='cursor-pointer p-1 text-slate-300 transition-colors hover:text-indigo-600'
        >
          <Pencil size={18} />
        </button>
        <button
          onClick={() => setConfirmOpen(true)}
          aria-label={`Delete task ${task.title}`}
          className='cursor-pointer p-1 text-slate-300 transition-colors hover:text-red-500'
        >
          <Trash2 size={18} />
        </button>
      </div>
      <ConfirmDialog
        open={confirmOpen}
        title='Delete this task?'
        description={`"${task.title}" will be permanently deleted. This can't be undone.`}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          onDelete(task._id);
        }}
      />
    </div>
  );
}
