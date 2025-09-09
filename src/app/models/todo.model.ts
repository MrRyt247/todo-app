export interface Todo {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  category: TodoCategory;
  priority: TodoPriority;
  createdAt: Date;
  updatedAt: Date;
  dueDate?: Date;
}

export enum TodoCategory {
  WORK = 'work',
  PERSONAL = 'personal',
  SHOPPING = 'shopping',
  HEALTH = 'health',
  LEARNING = 'learning',
}

export enum TodoPriority {
  LOW = 'low',
  MEDUIM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent',
}

export interface TodoFilter {
  category?: TodoCategory;
  priority?: TodoPriority;
  completed?: boolean;
  searchText?: string;
}

export interface TodoStats {
  total: number;
  completed: number;
  pending: number;
  byCategory: { [key in TodoCategory]?: number };
  byPriority: { [key in TodoPriority]?: number }
}
