import type { Timestamp } from 'firebase/firestore';

export interface Category {
id: string;
name: string;
slug: string;
isActive: boolean;
sortOrder: number;
imageUrl?: string;
createdAt?: Timestamp;
updatedAt?: Timestamp;
}
