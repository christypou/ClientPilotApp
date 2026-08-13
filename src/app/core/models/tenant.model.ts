import { Timestamp } from '@angular/fire/firestore';

export interface Tenant {
  id: string;
  name: string;
  createdAt: Timestamp;
  createdBy: string;
}
