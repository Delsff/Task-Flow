export type StatusType = 'pending' | 'in-progress' | 'completed';
export type PriorityType = 'LOW' | 'MEDIUM' | 'HIGH';

export interface Task {
  _id: string;
  title: string;
  description?: string;
  status: StatusType;
  priority: PriorityType;
  dueDate?: string;
  tags?: string[];
  createdAt: string;
}
export interface CreateTaskDto {
  title: string;
  description?: string;
  priority?: PriorityType;
  dueDate?: string;
  tags?: string[];
}

export interface UpdateTaskDto {
  title?: string;
  description?: string;
  status?: StatusType;
  priority?: PriorityType;
  dueDate?: string | null;
  tags?: string[];
}

export interface TagCount {
  tag: string;
  count: number;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface TaskStats {
  total: number;
  pending: number;
  'in-progress': number;
  completed: number;
}
