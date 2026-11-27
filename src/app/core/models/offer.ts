import type { Timestamp } from 'firebase/firestore';

export interface Offer {
  id: string;
  productId?: string;
  title: string;
  description: string;
  imageUrl: string;
  originalPrice: number;
  discountPrice: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}
