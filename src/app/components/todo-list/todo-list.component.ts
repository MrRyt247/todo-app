import { Component, OnDestroy, OnInit } from '@angular/core';
import { Observable, Subscription } from 'rxjs';
import { Todo } from '../../models/todo.model';
import { TodoService } from '../../services/todo.service';

@Component({
  selector: 'app-todo-list',
  templateUrl: './todo-list.component.html',
  styleUrl: './todo-list.component.css',
})
export class TodoListComponent implements OnInit, OnDestroy {
  todos$: Observable<Todo[]>;
  private subscription?: Subscription;

  constructor(private todoService: TodoService) {
    this.todos$ = this.todoService.filteredTodos$;
  }

  ngOnInit(): void {
    //Could add initialization logic here if needed
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  toggleTodo(id: string): void {
    this.todoService.toggleTodo(id);
  }

  deleteTodo(id: string): void {
    if (confirm('Are you sure you want to delete this todo?')) {
      this.todoService.deleteTodo(id);
    }
  }

  trackByTodoId(index: number, todo: Todo): string {
    return todo.id;
  }

  getPriorityClass(priority: string): string {
    return `priority-${priority.toLowerCase()}`;
  }

  isOverdue(dueDate?: Date): boolean {
    if (!dueDate) return false;
    return (
      new Date(dueDate) < new Date() &&
      new Date(dueDate).toDateString() !== new Date().toDateString()
    );
  }
}
