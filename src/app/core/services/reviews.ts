import { Injectable, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';

export interface Review {
  id: string;
  name: string;
  rating: number;
  comment: string;
  date: string;
}

interface ReviewsResponse {
  success: boolean;
  reviews: Review[];
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ReviewsService {

  private readonly apiUrl =
    'https://script.google.com/macros/s/AKfycbyhbHC6N6jBy7YVO-IQvsyuI55ZhziqFgEFkZ0N8se_gPvvYNjulLHhhSe8XDGHTTLkoQ/exec';

  private platformId = inject(PLATFORM_ID);

    getReviews(): Promise<Review[]> {
      if (!isPlatformBrowser(this.platformId)) {
         return Promise.resolve([]);
      }
    return new Promise((resolve, reject) => {
      const callbackName =
        `bunoraReviews_${Date.now()}_${Math.random().toString(36).slice(2)}`;

      const script = document.createElement('script');

      const timeout = window.setTimeout(() => {
        cleanup();
        reject(new Error('Reviews request timed out'));
      }, 15000);

      const cleanup = () => {
        window.clearTimeout(timeout);
        script.remove();
        delete (window as any)[callbackName];
      };

      (window as any)[callbackName] = (
        response: ReviewsResponse
      ) => {
        cleanup();

        if (!response.success) {
          reject(new Error(response.message || 'Failed to load reviews'));
          return;
        }

        resolve(response.reviews);
      };

      script.onerror = () => {
        cleanup();
        reject(new Error('Could not connect to Reviews API'));
      };

      script.src =
        `${this.apiUrl}?callback=${callbackName}`;

      document.body.appendChild(script);
    });
  }



submitReview(review: {
  name: string;
  rating: number;
  comment: string;
}): Promise<void> {
  if (!isPlatformBrowser(this.platformId)) {
    return Promise.reject(new Error('Browser environment required'));
  }

  const id = crypto.randomUUID();

  const payload = {
    ...review,
    id
  };

  return fetch(this.apiUrl, {
    method: 'POST',
    mode: 'no-cors',
    headers: {
      'Content-Type': 'text/plain;charset=UTF-8'
    },
    body: JSON.stringify(payload)
  }).then(() => {
    return new Promise<void>((resolve, reject) => {
      let attempts = 0;

      const checkStatus = () => {
        const callbackName =
          `bunoraStatus_${Date.now()}_${Math.random().toString(36).slice(2)}`;

        const script = document.createElement('script');

        const cleanup = () => {
          script.remove();
          delete (window as any)[callbackName];
        };

        (window as any)[callbackName] = (response: any) => {
          cleanup();

          if (response.success && response.found) {
            resolve();
            return;
          }

          attempts++;

          if (attempts >= 10) {
            reject(new Error('Review could not be verified in Google Sheets'));
            return;
          }

          setTimeout(checkStatus, 1500);
        };

        script.onerror = () => {
          cleanup();
          reject(new Error('Could not verify review submission'));
        };

        script.src =
          `${this.apiUrl}?callback=${callbackName}&action=status&id=${encodeURIComponent(id)}`;

        document.body.appendChild(script);
      };

      checkStatus();
    });
  });
}


}
