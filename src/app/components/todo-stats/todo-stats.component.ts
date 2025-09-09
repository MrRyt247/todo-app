import { Component, OnDestroy, OnInit } from '@angular/core';
import { Observable, Subscription } from 'rxjs';
import { TodoCategory, TodoPriority, TodoStats } from '../../models/todo.model';
import { TodoService } from '../../services/todo.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-todo-stats',
  imports: [CommonModule],
  templateUrl: './todo-stats.component.html',
  styleUrl: './todo-stats.component.css',
})
export class TodoStatsComponent implements OnInit, OnDestroy {
  stats$: Observable<TodoStats>;
  private subscription?: Subscription;

  completionPercentage = 0;
  categoryPercentages: {
    category: TodoCategory;
    percentage: number;
    count: number;
  }[] = [];
  priorityPercentages: {
    priority: TodoPriority;
    percentage: number;
    count: number;
  }[] = [];

  constructor(private todoService: TodoService) {
    this.stats$ = this.todoService.stats$;
  }

  ngOnInit(): void {
    this.setupStatsSubscription();
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  private setupStatsSubscription(): void {
    this.subscription = this.stats$.subscribe((stats) => {
      this.processStats(stats);
    });
  }

  private processStats(stats: TodoStats): void {
    this.completionPercentage =
      stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

    this.categoryPercentages = Object.entries(stats.byCategory)
      .map(([category, count]) => ({
        category: category as TodoCategory,
        count: count || 0,
        percentage:
          stats.total > 0 ? Math.round(((count || 0) / stats.total) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count);

    this.priorityPercentages = Object.entries(stats.byPriority)
      .map(([priority, count]) => ({
        priority: priority as TodoPriority,
        count: count || 0,
        percentage:
          stats.total > 0 ? Math.round(((count || 0) / stats.total) * 100) : 0,
      }))
      .sort(
        (a, b) =>
          this.getPriorityOrder(a.priority) - this.getPriorityOrder(b.priority)
      );
  }

  private getPriorityOrder(priority: TodoPriority): number {
    const order: Record<TodoPriority, number> = {
      [TodoPriority.LOW]: 1,
      [TodoPriority.MEDIUM]: 2,
      [TodoPriority.HIGH]: 3,
      [TodoPriority.URGENT]: 4,
    };
    return order[priority];
  }

  getCompletionColor(): string {
    if (this.completionPercentage >= 80) return '#28a745'; // Green
    if (this.completionPercentage >= 50) return '#ffc107'; // Yellow
    if (this.completionPercentage >= 20) return '#fd7e14'; // Orange
    return '#dc3545'; // Red
  }

  getCategoryColor(category: TodoCategory): string {
    const colors: Record<TodoCategory, string> = {
      [TodoCategory.WORK]: '#007bff',
      [TodoCategory.PERSONAL]: '#28a745',
      [TodoCategory.SHOPPING]: '#ffc107',
      [TodoCategory.HEALTH]: '#dc3545',
      [TodoCategory.LEARNING]: '#6f42c1',
    };
    return colors[category];
  }

  getPriorityColor(priority: TodoPriority): string {
    const colors: Record<TodoPriority, string> = {
      [TodoPriority.LOW]: '#28a745',
      [TodoPriority.MEDIUM]: '#ffc107',
      [TodoPriority.HIGH]: '#fd7e14',
      [TodoPriority.URGENT]: '#dc3545',
    };
    return colors[priority];
  }

  hasStats(stats: TodoStats): boolean {
    return stats.total > 0;
  }
}
