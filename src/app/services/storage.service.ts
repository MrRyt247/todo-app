import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class StorageService {
  private readonly STORAGE_KEY = 'todo-app-data';

  saveData<T>(key: string, data: T): void {
    try {
      const existingData = this.getAllData();
      existingData[key] = data;

      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(existingData));
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  }

  getData<T>(key: string): T | null {
    try {
      const data = this.getAllData();
      return data[key] || null;
    } catch (error) {
      console.error('Error reading from localStorage:', error);
      return null;
    }
  }

  private getAllData(): any {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      return data ? JSON.parse(data) : {};
    } catch (error) {
      console.error('Error parsing localStorage data:', error);
      return {};
    }
  }

  clearData(key?: string): void {
    if (key) {
      const data = this.getAllData();
      delete data[key];
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
    } else {
      localStorage.removeItem(this.STORAGE_KEY);
    }
  }
}
