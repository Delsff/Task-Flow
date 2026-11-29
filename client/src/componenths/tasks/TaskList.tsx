import { Loader2 } from 'lucide-react';
import type { StatusType, Task } from '../../types/task';
import TaskItem from './TaskItem';

interface Props {
  tasks: Task[];
  loading: boolean;
  emptyText: string;
  hasMore: boolean;
  loadingMore: boolean;
  onLoadMore: () => void;
  onStatusChange: (task: Task, status: StatusType) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onTagClick?: (tag: string) => void;
}

export default function TaskList({
  tasks,
  loading,
  emptyText,
  hasMore,
  loadingMore,
  onLoadMore,
  onStatusChange,
  onEdit,
  onDelete,
  onTagClick,
}: Props) {
  if (loading) {
    return (
      <div className='space-y-3'>
        {[0, 1, 2].map((i) => (
          <div key={i} className='h-16 animate-pulse rounded-2xl bg-slate-200/70' />
        ))}
      </div>
    );
  }
  if (tasks.length === 0) {
    return (
      <div className='rounded-2xl border border-slate-200 bg-white py-12 text-center'>
        <p className='text-sm text-slate-400 sm:text-base'>{emptyText}</p>
      </div>
    );
  }
  return (
    <div className='space-y-3'>
      {tasks.map((task) => (
        <TaskItem
          key={task._id}
          task={task}
          onStatusChange={onStatusChange}
          onEdit={onEdit}
          onDelete={onDelete}
          onTagClick={onTagClick}
        />
      ))}
      {hasMore && (
        <button
          onClick={onLoadMore}
          disabled={loadingMore}
          className='mx-auto flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-60'
        >
          {loadingMore && <Loader2 size={16} className='animate-spin' />}
          Load more
        </button>
      )}
    </div>
  );
}
