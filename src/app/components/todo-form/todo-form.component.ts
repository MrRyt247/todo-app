import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { Todo, TodoCategory, TodoPriority } from '../../models/todo.model';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-todo-form',
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './todo-form.component.html',
  styleUrl: './todo-form.component.css',
})
export class TodoFormComponent implements OnInit, OnDestroy {
  @Input() todo?: Todo; // Optional input for editing
  @Output() save = new EventEmitter<
    Omit<Todo, 'id' | 'createdAt' | 'updatedAt'>
  >();
  @Output() cancel = new EventEmitter<void>();

  todoForm: FormGroup;
  categories = Object.values(TodoCategory);
  priorities = Object.values(TodoPriority);
  private formSubscription?: Subscription;

  constructor(private fb: FormBuilder) {
    this.todoForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(1)]],
      description: [''],
      category: [TodoCategory.PERSONAL, Validators.required],
      priority: [TodoPriority.MEDIUM, Validators.required],
      dueDate: [''],
    });
  }

  ngOnInit(): void {
    if (this.todo) {
      this.populateForm(this.todo);
    }
    this.setupFormValidation();
  }

  ngOnDestroy(): void {
    this.formSubscription?.unsubscribe();
  }

  private populateForm(todo: Todo): void {
    this.todoForm.patchValue({
      title: todo.title,
      description: todo.description || '',
      category: todo.category,
      priority: todo.priority,
      dueDate: todo.dueDate ? todo.dueDate.toISOString().split('T')[0] : '',
    });
  }

  private setupFormValidation(): void {
    this.formSubscription = this.todoForm.valueChanges.subscribe(() => {
      // Could add real-time analytics or logging here
      // console.log('Form changed:', this.todoForm.value);
    });
  }
  onSubmit(): void {
    if (this.todoForm.invalid) {
      this.todoForm.markAllAsTouched();
      return;
    }

    const formValue = this.todoForm.value;
    const todoData: Omit<Todo, 'id' | 'createdAt' | 'updatedAt'> = {
      title: formValue.title.trim(),
      description: formValue.description?.trim() || undefined,
      category: formValue.category,
      priority: formValue.priority,
      completed: this.todo?.completed ?? false,
      dueDate: formValue.dueDate ? new Date(formValue.dueDate) : undefined,
    };

    this.save.emit(todoData);
  }

  onCancel(): void {
    this.cancel.emit();
  }

  get title() {
    return this.todoForm.get('title');
  }
  get category() {
    return this.todoForm.get('category');
  }
  get priority() {
    return this.todoForm.get('priority');
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.todoForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }

  getFieldError(fieldName: string): string {
    const field = this.todoForm.get(fieldName);
    if (!field || !field.errors) return '';

    if (field.errors['required']) return 'This field is required';
    if (field.errors['minlength'])
      return `Minimum ${field.errors['minlength'].requiredLength} characters`;

    return 'Invalid input';
  }
}
