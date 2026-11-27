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
import { Product } from '../models/product';

@Injectable({
providedIn: 'root'
})
export class ProductService {
private firestore = inject(Firestore);
private injector = inject(Injector);

  getAllProducts(): Observable<Product[]> {
return runInInjectionContext(this.injector, () => {
const productsRef = collection(this.firestore, 'products');
  return collectionData(productsRef, {
    idField: 'id'
  }) as Observable<Product[]>;
});


  }

  getAvailableProducts(): Observable<Product[]> {
return runInInjectionContext(this.injector, () => {
const productsRef = collection(this.firestore, 'products');
  const productsQuery = query(
    productsRef,
    where('isAvailable', '==', true),
    orderBy('createdAt', 'desc')
  );

  return collectionData(productsQuery, {
    idField: 'id'
  }) as Observable<Product[]>;
});


  }

  getProductsByCategory(categoryId: string): Observable<Product[]> {
return runInInjectionContext(this.injector, () => {
const productsRef = collection(this.firestore, 'products');
  const productsQuery = query(
    productsRef,
    where('isAvailable', '==', true),
    where('categoryId', '==', categoryId),
    orderBy('createdAt', 'desc')
  );

  return collectionData(productsQuery, {
    idField: 'id'
  }) as Observable<Product[]>;
});


  }

  addProduct(product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
return runInInjectionContext(this.injector, async () => {
const productsRef = collection(this.firestore, 'products');
  const docRef = await addDoc(productsRef, {
    ...product,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });

  return docRef.id;
});


  }

  updateProduct(
id: string,
product: Partial<Omit<Product, 'id' | 'createdAt'>>
): Promise<void> {
return runInInjectionContext(this.injector, async () => {
const productRef = doc(this.firestore, 'products', id);
  await updateDoc(productRef, {
    ...product,
    updatedAt: serverTimestamp()
  });
});


  }

  deleteProduct(id: string): Promise<void> {
return runInInjectionContext(this.injector, async () => {
const productRef = doc(this.firestore, 'products', id);
  await deleteDoc(productRef);
});


  }
}
