import { Injectable, inject, Injector, runInInjectionContext } from '@angular/core';

import {
Firestore,
collection,
collectionData,
doc,
addDoc,
updateDoc,
deleteDoc,
serverTimestamp,
query,
where
} from '@angular/fire/firestore';

import { Observable } from 'rxjs';
import { Offer } from '../models/offer';

@Injectable({
providedIn: 'root'
})
export class OffersService {
private firestore = inject(Firestore);
private injector = inject(Injector);

  getAllOffers(): Observable<Offer[]> {
return runInInjectionContext(this.injector, () => {
const offersRef = collection(this.firestore, 'offers');
  return collectionData(offersRef, {
    idField: 'id'
  }) as Observable<Offer[]>;
});


  }

  getActiveOffers(): Observable<Offer[]> {
return runInInjectionContext(this.injector, () => {
const offersRef = collection(this.firestore, 'offers');
  const activeOffersQuery = query(
    offersRef,
    where('isActive', '==', true)
  );

  return collectionData(activeOffersQuery, {
    idField: 'id'
  }) as Observable<Offer[]>;
});


  }

  addOffer(offer: Omit<Offer, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
return runInInjectionContext(this.injector, async () => {
const offersRef = collection(this.firestore, 'offers');
  const docRef = await addDoc(offersRef, {
    ...offer,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });

  return docRef.id;
});


  }

  updateOffer(
id: string,
offer: Partial<Omit<Offer, 'id' | 'createdAt'>>
): Promise<void> {
return runInInjectionContext(this.injector, async () => {
const offerRef = doc(this.firestore, 'offers', id);
  await updateDoc(offerRef, {
    ...offer,
    updatedAt: serverTimestamp()
  });
});


  }

  deleteOffer(id: string): Promise<void> {
return runInInjectionContext(this.injector, async () => {
const offerRef = doc(this.firestore, 'offers', id);
  await deleteDoc(offerRef);
});


  }
}
