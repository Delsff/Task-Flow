import { useCallback, useEffect, useRef, useState } from 'react';
import api from '../api/axios';
import type {
  CreateTaskDto,
  Pagination,
  StatusType,
  TagCount,
  Task,
  TaskStats,
  UpdateTaskDto,
} from '../types/task';

export interface TaskQuery {
  status?: StatusType;
  search?: string;
  tag?: string;
  dueFrom?: string;
  dueTo?: string;
}

const PAGE_SIZE = 10;
const EMPTY_STATS: TaskStats = { total: 0, pending: 0, 'in-progress': 0, completed: 0 };

export function useTasks(enabled: boolean, query: TaskQuery) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [stats, setStats] = useState<TaskStats>(EMPTY_STATS);
  const [tags, setTags] = useState<TagCount[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');

  const { status, search, tag, dueFrom, dueTo } = query;
  const requestId = useRef(0);

  const fetchPage = useCallback(
    async (page: number, silent = false) => {
      const id = ++requestId.current;
      if (!silent) (page === 1 ? setLoading : setLoadingMore)(true);

      try {
        const { data } = await api.get<{ data: Task[]; pagination: Pagination }>('/tasks', {
          params: {
            status,
            search: search || undefined,
            tag,
            dueFrom,
            dueTo,
            page,
            limit: PAGE_SIZE,
          },
        });
        if (id !== requestId.current) return;
        setTasks((prev) => (page === 1 ? data.data : [...prev, ...data.data]));
        setPagination(data.pagination);
        setError('');
      } catch {
        if (id === requestId.current) setError('Failed to load tasks.');
      } finally {
        if (id === requestId.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [status, search, tag, dueFrom, dueTo],
  );
  const fetchStats = useCallback(async () => {
    try {
      const { data } = await api.get<TaskStats>('/tasks/stats');
      setStats(data);
    } catch {}
  }, []);

  const fetchTags = useCallback(async () => {
    try {
      const { data } = await api.get<TagCount[]>('/tasks/tags');
      setTags(data);
    } catch {}
  }, []);
  useEffect(() => {
    if (!enabled) {
      setTasks([]);
      setPagination(null);
      return;
    }
    fetchPage(1);
  }, [enabled, fetchPage]);
  useEffect(() => {
    if (enabled) {
      fetchStats();
      fetchTags();
    } else {
      setStats(EMPTY_STATS);
      setTags([]);
    }
  }, [enabled, fetchStats, fetchTags]);
  const matchesQuery = (t: Task) => {
    if (status && t.status !== status) return false;
    if (tag && !t.tags?.includes(tag)) return false;
    if (dueFrom || dueTo) {
      if (!t.dueDate) return false;
      const due = new Date(t.dueDate);
      if (dueFrom && due < new Date(dueFrom)) return false;
      if (dueTo && due >= new Date(dueTo)) return false;
    }
    return true;
  };
  const createTask = async (dto: CreateTaskDto) => {
    const { data } = await api.post<Task>('/tasks', dto);
    await Promise.all([fetchPage(1, true), fetchStats(), fetchTags()]);
    return data;
  };
  const updateTask = async (task: Task, patch: UpdateTaskDto) => {
    const { data } = await api.put<Task>(`/tasks/${task._id}`, patch);
    setTasks((prev) =>
      matchesQuery(data)
        ? prev.map((t) => (t._id === data._id ? data : t))
        : prev.filter((t) => t._id !== data._id),
    );
    fetchStats();
    if (patch.tags) fetchTags();
    return data;
  };
  const setTaskStatus = (task: Task, nextStatus: StatusType) =>
    updateTask(task, { status: nextStatus });
  const deleteTask = async (id: string) => {
    await api.delete(`/tasks/${id}`);
    setTasks((prev) => prev.filter((t) => t._id !== id));
    setPagination((p) => (p ? { ...p, total: Math.max(p.total - 1, 0) } : p));
    fetchStats();
    fetchTags();
  };
  const hasMore = !!pagination && pagination.page < pagination.pages;
  const loadMore = () => {
    if (pagination && hasMore && !loadingMore) fetchPage(pagination.page + 1);
  };

  return {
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
  };
}
