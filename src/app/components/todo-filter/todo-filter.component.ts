import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged, Subject, Subscription } from 'rxjs';
import { TodoCategory, TodoFilter, TodoPriority } from '../../models/todo.model';
import { TodoService } from '../../services/todo.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-todo-filter',
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './todo-filter.component.html',
  styleUrl: './todo-filter.component.css',
})
export class TodoFilterComponent implements OnInit, OnDestroy {
  filterForm: FormGroup;
  categories = Object.values(TodoCategory);
  priorities = Object.values(TodoPriority);

  private searchSubject = new Subject<string>();
  private subscriptions: Subscription[] = [];

  constructor(private fb: FormBuilder, private todoService: TodoService) {
    this.filterForm = this.fb.group({
      category: [''],
      priority: [''],
      completed: [''],
      searchText: [''],
    });
  }

  ngOnInit(): void {
    this.setupFormListeners();
    this.setupSearchDebounce();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((sub) => sub.unsubscribe());
    this.searchSubject.complete();
  }

  private setupFormListeners(): void {
    const immediateControls = ['category', 'priority', 'completed'];
    immediateControls.forEach((controlName) => {
      const subscription = this.filterForm
        .get(controlName)
        ?.valueChanges.subscribe((value) => {
          this.updateFilter();
        });
      if (subscription) {
        this.subscriptions.push(subscription);
      }
    });
  }

  private setupSearchDebounce(): void {
    const searchSubscription = this.searchSubject
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe((searchText) => {
        this.updateFilter();
      });

    this.subscriptions.push(searchSubscription);
  }

  onSearchInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchSubject.next(target.value);
  }

  private updateFilter(): void {
    const formValue = this.filterForm.value;
    const filter: TodoFilter = {};

    if (formValue.category) {
      filter.category = formValue.category as TodoCategory;
    }

    if (formValue.priority) {
      filter.priority = formValue.priority as TodoPriority;
    }

    if (formValue.completed !== '' && formValue.completed !== null) {
      filter.completed = formValue.completed === 'true';
    }

    if (formValue.searchText?.trim()) {
      filter.searchText = formValue.searchText.trim();
    }

    this.todoService.setFilter(filter);
  }

  clearFilter(): void {
    this.filterForm.reset({
      category: '',
      priority: '',
      completed: '',
      searchText: '',
    });
    this.todoService.clearFilter();
  }

  getActiveFilterCount(): number {
    const formValue = this.filterForm.value;
    let count = 0;

    if (formValue.category) count++;
    if (formValue.priority) count++;
    if (formValue.completed !== '' && formValue.completed !== null) count++;
    if (formValue.searchText?.trim()) count++;

    return count;
  }
}
