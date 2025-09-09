import { Routes } from '@angular/router';
import { TodoPageComponent } from './components/todo-page/todo-page.component';

export const routes: Routes = [
  { path: '', component: TodoPageComponent, pathMatch: 'full' },
  { path: '**', redirectTo: '' }
];
