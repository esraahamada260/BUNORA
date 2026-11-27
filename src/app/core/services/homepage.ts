import { Injectable, inject, Injector, runInInjectionContext } from '@angular/core';
import {
  Firestore,
  doc,
  getDoc,
  setDoc,
  serverTimestamp
} from '@angular/fire/firestore';

import { HomepageSettings } from '../models/homepage-settings';

@Injectable({
  providedIn: 'root'
})
export class HomepageService {
  private firestore = inject(Firestore);
  private injector = inject(Injector);

  private settingsRef() {
    return doc(this.firestore, 'homepage', 'settings');
  }

  async getSettings(): Promise<HomepageSettings | null> {
    return runInInjectionContext(this.injector, async () => {
      const snapshot = await getDoc(this.settingsRef());

      if (!snapshot.exists()) {
        return null;
      }

      return snapshot.data() as HomepageSettings;
    });
  }

  async saveSettings(settings: HomepageSettings): Promise<void> {
    return runInInjectionContext(this.injector, async () => {
      await setDoc(
        this.settingsRef(),
        {
          ...settings,
          updatedAt: serverTimestamp()
        },
        { merge: true }
      );
    });
  }
}
