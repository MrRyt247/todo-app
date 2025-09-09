import { Injectable } from '@angular/core';
import { BehaviorSubject, combineLatest, map, Observable } from 'rxjs';
import { Todo, TodoCategory, TodoFilter, TodoPriority, TodoStats } from '../models/todo.model';
import { StorageService } from './storage.service';

@Injectable({
  providedIn: 'root',
})
export class TodoService {
  private readonly TODOS_KEY = 'todos';
  private todosSubject = new BehaviorSubject<Todo[]>([]);
  private filterSubject = new BehaviorSubject<TodoFilter>({});

  public todos$ = this.todosSubject.asObservable();
  public filter$ = this.filterSubject.asObservable();

  public filteredTodos$: Observable<Todo[]> = combineLatest([
    this.todos$,
    this.filter$,
  ]).pipe(map(([todos, filter]) => this.applyFilter(todos, filter)));

  public stats$: Observable<TodoStats> = this.todos$.pipe(
    map((todos) => this.calculateStats(todos))
  );

  constructor(private storageService: StorageService) {
    this.loadTodosFromStorage();
  }

  addTodo(todoData: Omit<Todo, 'id' | 'createdAt' | 'updatedAt'>): void {
    const newTodo: Todo = {
      ...todoData,
      id: this.generateId(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const currentTodos = this.todosSubject.value;
    const updatedTodos = [...currentTodos, newTodo];

    this.updateTodos(updatedTodos);
  }

  updateTodo(id: string, updates: Partial<Todo>): void {
    const currentTodos = this.todosSubject.value;
    const updatedTodos = currentTodos.map((todo) =>
      todo.id === id ? { ...todo, ...updates, updatedAt: new Date() } : todo
    );

    this.updateTodos(updatedTodos);
  }

  deleteTodo(id: string): void {
    const currentTodos = this.todosSubject.value;
    const updatedTodos = currentTodos.filter((todo) => todo.id !== id);

    this.updateTodos(updatedTodos);
  }

  toggleTodo(id: string): void {
    const currentTodos = this.todosSubject.value;
    const todo = currentTodos.find((t) => t.id === id);

    if (todo) {
      this.updateTodo(id, { completed: !todo.completed });
    }
  }

  setFilter(filter: TodoFilter): void {
    this.filterSubject.next(filter);
  }

  clearFilter(): void {
    this.filterSubject.next({});
  }

  private updateTodos(todos: Todo[]): void {
    this.todosSubject.next(todos);
    this.saveTodosToStorage(todos);
  }

  private loadTodosFromStorage(): void {
    const savedTodos = this.storageService.getData<Todo[]>(this.TODOS_KEY);
    if (savedTodos) {
      const todos = savedTodos.map((todo) => ({
        ...todo,
        createdAt: new Date(todo.createdAt),
        updatedAt: new Date(todo.updatedAt),
        dueDate: todo.dueDate ? new Date(todo.dueDate) : undefined,
      }));
      this.todosSubject.next(todos);
    }
  }

  private saveTodosToStorage(todos: Todo[]): void {
    this.storageService.saveData(this.TODOS_KEY, todos);
  }

  private applyFilter(todos: Todo[], filter: TodoFilter): Todo[] {
    return todos.filter((todo) => {
      if (filter.category && todo.category !== filter.category) {
        return false;
      }

      if (filter.priority && todo.priority !== filter.priority) {
        return false;
      }

      if (
        filter.completed !== undefined &&
        todo.completed !== filter.completed
      ) {
        return false;
      }

      if (filter.searchText) {
        const searchLower = filter.searchText.toLowerCase();
        const titleMatch = todo.title.toLowerCase().includes(searchLower);
        const descMatch =
          todo.description?.toLowerCase().includes(searchLower) || false;

        if (!titleMatch && !descMatch) {
          return false;
        }
      }

      return true;
    });
  }

  private calculateStats(todos: Todo[]): TodoStats {
    const stats: TodoStats = {
      total: todos.length,
      completed: todos.filter((t) => t.completed).length,
      pending: todos.filter((t) => !t.completed).length,
      byCategory: {},
      byPriority: {},
    };

    Object.values(TodoCategory).forEach((category) => {
      stats.byCategory[category] = todos.filter(
        (t) => t.category === category
      ).length;
    });

    Object.values(TodoPriority).forEach((priority) => {
      stats.byPriority[priority] = todos.filter(
        (t) => t.priority === priority
      ).length;
    });

    return stats;
  }

  private generateId(): string {
    return Date.now().toString() + Math.random().toString(36).substring(2, 11);
  }
}
