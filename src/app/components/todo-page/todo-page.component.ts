import { Component, OnInit } from '@angular/core';
import { Todo } from '../../models/todo.model';
import { TodoService } from '../../services/todo.service';
import { CommonModule } from '@angular/common';
import { TodoFilterComponent } from '../todo-filter/todo-filter.component';
import { TodoFormComponent } from '../todo-form/todo-form.component';
import { TodoStatsComponent } from '../todo-stats/todo-stats.component';
import { TodoListComponent } from '../todo-list/todo-list.component';

@Component({
  selector: 'app-todo-page',
  imports: [CommonModule, TodoFilterComponent, TodoStatsComponent, TodoListComponent, TodoFormComponent],
  templateUrl: './todo-page.component.html',
  styleUrl: './todo-page.component.css',
})
export class TodoPageComponent implements OnInit {
  currentView: 'list' | 'form' = 'list';
  editingTodo: Todo | null = null;
  isLoading = false;
  error: string | null = null;

  constructor(private todoService: TodoService) {}

  ngOnInit(): void {
    this.loadInitialData();
  }

  private loadInitialData(): void {
    // In a real app, might show loading spinner here
    // For localStorage, data is already loaded by service
    this.isLoading = false;
  }

  showAddForm(): void {
    this.editingTodo = null;
    this.currentView = 'form';
  }

  showEditForm(todo: Todo): void {
    this.editingTodo = todo;
    this.currentView = 'form';
  }

  onSaveTodo(todoData: Omit<Todo, 'id' | 'createdAt' | 'updatedAt'>): void {
    try {
      if (this.editingTodo) {
        this.todoService.updateTodo(this.editingTodo.id, {
          ...todoData,
          updatedAt: new Date(),
        });
      } else {
        this.todoService.addTodo(todoData);
      }

      this.currentView = 'list';
      this.editingTodo = null;

      console.log(this.editingTodo ? 'Todo updated!' : 'Todo added!');
    } catch (error) {
      this.handleError('Failed to save todo. Please try again.');
    }
  }

  onCancelForm(): void {
    this.currentView = 'list';
    this.editingTodo = null;
  }

  private handleError(message: string): void {
    this.error = message;
    console.error(message);

    setTimeout(() => {
      this.error = null;
    }, 5000);
  }

  get pageTitle(): string {
    if (this.currentView === 'form') {
      return this.editingTodo ? 'Edit Todo' : 'Add New Todo';
    }
    return 'My Todo Manager';
  }

  get hasTodos$() {
    return this.todoService.todos$;
  }
}
