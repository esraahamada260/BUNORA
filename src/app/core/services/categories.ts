import { Injectable, inject, Injector, runInInjectionContext } from '@angular/core';

import {
  Firestore,
  collection,
  collectionData,
  query,
  where,
  orderBy,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp
} from '@angular/fire/firestore';

import { Observable } from 'rxjs';
import { Category } from '../models/category';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  private firestore = inject(Firestore);
  private injector = inject(Injector);

  getAllCategories(): Observable<Category[]> {
    return runInInjectionContext(this.injector, () => {
      const categoriesRef = collection(this.firestore, 'categories');

      return collectionData(categoriesRef, {
        idField: 'id'
      }) as Observable<Category[]>;
    });
  }

  getActiveCategories(): Observable<Category[]> {
    return runInInjectionContext(this.injector, () => {
      const categoriesRef = collection(this.firestore, 'categories');

      const categoriesQuery = query(
        categoriesRef,
        where('isActive', '==', true),
        orderBy('sortOrder', 'asc')
      );

      return collectionData(categoriesQuery, {
        idField: 'id'
      }) as Observable<Category[]>;
    });
  }

  async addCategory(category: Omit<Category, 'id'>): Promise<string> {
    return runInInjectionContext(this.injector, async () => {
      const categoriesRef = collection(this.firestore, 'categories');

      const docRef = await addDoc(categoriesRef, {
        ...category,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      return docRef.id;
    });
  }

  async updateCategory(
    id: string,
    category: Partial<Category>
  ): Promise<void> {
    return runInInjectionContext(this.injector, async () => {
      const categoryRef = doc(this.firestore, 'categories', id);

      await updateDoc(categoryRef, {
        ...category,
        updatedAt: serverTimestamp()
      });
    });
  }

  async deleteCategory(id: string): Promise<void> {
    return runInInjectionContext(this.injector, async () => {
      const categoryRef = doc(this.firestore, 'categories', id);

      await deleteDoc(categoryRef);
    });
  }
}
