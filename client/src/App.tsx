import { useEffect, useMemo, useState } from 'react';
import type { CreateTaskDto, StatusType, Task, UpdateTaskDto } from './types/task';
import { useAuth } from './hooks/useAuth';
import { useTasks, type TaskQuery } from './hooks/useTasks';
import { useNotification } from './hooks/useNotifications';
import { useDebounce } from './hooks/useDebounce';
import { todayRange } from './utils/date';
import AuthPage from './componenths/auth/AuthPage';
import SideBar, { type Tab } from './componenths/layout/Sidebar';
import Header from './componenths/layout/Header';
import StatsCards from './componenths/tasks/StatsCards';
import TaskForm from './componenths/tasks/TaskForm';
import TaskFilters, { type FilterValue } from './componenths/tasks/TaskFilters';
import TagFilter from './componenths/tasks/TagFilter';
import TaskList from './componenths/tasks/TaskList';
import EditTaskModal from './componenths/tasks/EditTaskModal';
import SettingsPage from './componenths/settings/SettingsPage';
import './App.css';

export default function App() {
  const { user, login, logout, updateUser } = useAuth();
  const { items: notifications, push, clear } = useNotification();

  const [tab, setTab] = useState<Tab>('dashboard');
  const [filter, setFilter] = useState<FilterValue>('all');
  const [tag, setTag] = useState<string | undefined>();
  const [search, setSearch] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);

  const debouncedSearch = useDebounce(search.trim());
  const today = useMemo(todayRange, []);

  const query = useMemo<TaskQuery>(() => {
    switch (tab) {
      case 'today':
        return { dueFrom: today.from, dueTo: today.to, search: debouncedSearch };
      case 'completed':
        return { status: 'completed', search: debouncedSearch };
      default:
        return {
          status: filter === 'all' ? undefined : filter,
          tag,
          search: debouncedSearch,
        };
    }
  }, [tab, filter, tag, debouncedSearch, today]);

  const {
    tasks,
    stats,
    tags,
    hasMore,
    loading,
    loadingMore,
    error,
    createTask,
    updateTask,
    setTaskStatus,
    deleteTask,
    loadMore,
  } = useTasks(!!user, query);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  if (!user) return <AuthPage onLoginSuccess={login} />;
  const counts: Record<FilterValue, number> = {
    all: stats.total,
    pending: stats.pending,
    'in-progress': stats['in-progress'],
    completed: stats.completed,
  };
  const handleCreate = async (dto: CreateTaskDto) => {
    try {
      const task = await createTask(dto);
      push(`New task added: "${task.title}"`);
    } catch {
      push('Could not create the task. Try again.');
    }
  };
  const handleStatusChange = async (task: Task, status: StatusType) => {
    if (task.status === status) return;
    try {
      const updated = await setTaskStatus(task, status);
      if (updated.status === 'completed') push(`Task "${updated.title}" completed ✅`);
    } catch {
      push('Could not update the task.');
    }
  };
  const handleSaveEdit = async (patch: UpdateTaskDto) => {
    if (!editing) return;
    const updated = await updateTask(editing, patch);
    push(`Task "${updated.title}" updated`);
  };
  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await deleteTask(id);
    } catch {
      push('Could not delete the task.');
    }
  };
  const handleTagClick = (clicked: string) => {
    setTab('dashboard');
    setTag(clicked);
  };

  const listProps = {
    loading,
    hasMore,
    loadingMore,
    onLoadMore: loadMore,
    onStatusChange: handleStatusChange,
    onEdit: setEditing,
    onDelete: handleDelete,
    onTagClick: handleTagClick,
  };

  return (
    <div className='relative flex min-h-screen overflow-x-hidden bg-slate-100 font-sans text-slate-800'>
      <SideBar
        activeTab={tab}
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onChange={(next) => {
          setTab(next);
          setMenuOpen(false);
        }}
        onLogout={logout}
      />
      <main className='w-full max-w-full flex-1 overflow-y-auto p-4 sm:p-6 md:p-8'>
        <Header
          search={search}
          onSearchChange={setSearch}
          notifications={notifications}
          onClearNotifications={clear}
          onOpenMenu={() => setMenuOpen(true)}
        />
        {error && (
          <p role='alert' className='mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-600'>
            {error}
          </p>
        )}
        {tab === 'dashboard' && (
          <>
            <div className='mb-8'>
              <h1 className='text-2xl font-bold text-slate-900 sm:text-3xl'>
                Good day, {user.name}! 👋
              </h1>
              <p className='mt-1 text-sm text-slate-500 sm:text-base'>
                Here's what's happening with your tasks.
              </p>
            </div>
            <StatsCards stats={stats} />
            <TaskForm onSubmit={handleCreate} />
            <div className='mb-4 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center'>
              <h2 className='text-lg font-bold text-slate-900 sm:text-xl'>
                My Tasks{' '}
                {debouncedSearch && (
                  <span className='text-sm font-normal text-slate-400'>
                    (search: "{debouncedSearch}")
                  </span>
                )}
              </h2>
              <TaskFilters value={filter} onChange={setFilter} counts={counts} />
            </div>
            <TagFilter tags={tags} active={tag} onChange={setTag} />
            <TaskList
              {...listProps}
              tasks={tasks}
              emptyText={
                debouncedSearch || tag ? 'No tasks match your filters.' : 'You have no tasks.'
              }
            />
          </>
        )}
        {tab === 'today' && (
          <>
            <h1 className='mb-2 text-2xl font-bold text-slate-900 sm:text-3xl'>Today's Tasks 📅</h1>
            <p className='mb-6 text-sm text-slate-500 sm:text-base'>
              Tasks due today ({new Date().toLocaleDateString()})
            </p>
            <TaskList {...listProps} tasks={tasks} emptyText='Nothing due today.' />
          </>
        )}
        {tab === 'completed' && (
          <>
            <h1 className='mb-2 text-2xl font-bold text-slate-900 sm:text-3xl'>Completed ✅</h1>
            <p className='mb-6 text-sm text-slate-500 sm:text-base'>Archive of completed tasks</p>
            <TaskList {...listProps} tasks={tasks} emptyText='No completed tasks yet.' />
          </>
        )}
        {tab === 'settings' && <SettingsPage user={user} onUserUpdate={updateUser} />}
      </main>
      {editing && (
        <EditTaskModal
          key={editing._id}
          task={editing}
          onSave={handleSaveEdit}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
