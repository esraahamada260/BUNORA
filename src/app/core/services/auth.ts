import { Firestore, doc, getDoc } from '@angular/fire/firestore';
import { firstValueFrom, take } from 'rxjs';
import { Injectable, inject, Injector, runInInjectionContext } from '@angular/core';
import {
  Auth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  authState
} from '@angular/fire/auth';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private auth = inject(Auth);
  private firestore = inject(Firestore);
  private injector = inject(Injector);

  async login(email: string, password: string): Promise<void> {
    const credential = await signInWithEmailAndPassword(
      this.auth,
      email,
      password
    );

    const user = credential.user;

    const adminRef = runInInjectionContext(this.injector, () =>
      doc(this.firestore, 'admins', user.uid)
    );

    const adminSnapshot = await runInInjectionContext(
      this.injector,
      () => getDoc(adminRef)
    );

    const adminData = adminSnapshot.data();

    if (
      !adminSnapshot.exists() ||
      adminData?.['role'] !== 'admin' ||
      adminData?.['isActive'] !== true
    ) {
      await signOut(this.auth);
      throw new Error('You do not have administrator permissions.');
    }
  }

async isAdmin(): Promise<boolean> {
  const user = await new Promise<any>((resolve, reject) => {
    const unsubscribe = onAuthStateChanged(
      this.auth,
      (user) => {
        unsubscribe();
        resolve(user);
      },
      (error) => {
        unsubscribe();
        reject(error);
      }
    );
  });

  if (!user) {
    return false;
  }

  const adminRef = runInInjectionContext(this.injector, () =>
    doc(this.firestore, 'admins', user.uid)
  );

  const adminSnapshot = await runInInjectionContext(
    this.injector,
    () => getDoc(adminRef)
  );

  const adminData = adminSnapshot.data();

  return (
    adminSnapshot.exists() &&
    adminData?.['role'] === 'admin' &&
    adminData?.['isActive'] === true
  );
}

  async logout(): Promise<void> {
    await signOut(this.auth);
  }
}
