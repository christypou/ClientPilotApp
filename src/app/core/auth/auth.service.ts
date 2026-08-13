import { Injectable, inject } from '@angular/core';
import {
  Auth,
  authState,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  User
} from '@angular/fire/auth';
import {
  Firestore,
  collection,
  doc,
  docData,
  getDoc,
  serverTimestamp,
  writeBatch
} from '@angular/fire/firestore';
import { Observable, switchMap, of, tap } from 'rxjs';

import { AppUser } from '../models/user.model';
import { Tenant } from '../models/tenant.model';
import { TenantService } from '../tenant/tenant.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly auth = inject(Auth);
  private readonly firestore = inject(Firestore);
  private readonly tenantService = inject(TenantService);

  readonly user$: Observable<User | null> = authState(this.auth);

  readonly appUser$: Observable<AppUser | null> = this.user$.pipe(
    switchMap((user) => {
      if (!user) {
        this.tenantService.setTenant(null);
        return of(null);
      }
      return docData(doc(this.firestore, `users/${user.uid}`)) as Observable<AppUser>;
    }),
    tap((appUser) => {
      if (appUser) {
        this.loadTenant(appUser.tenantId);
      }
    })
  );

  private async loadTenant(tenantId: string): Promise<void> {
    const snap = await getDoc(doc(this.firestore, `tenants/${tenantId}`));
    this.tenantService.setTenant(snap.exists() ? ({ id: snap.id, ...snap.data() } as Tenant) : null);
  }

  /** Creates a new business (tenant) and its first user (owner) atomically. */
  async signUp(email: string, password: string, displayName: string, businessName: string): Promise<void> {
    const credential = await createUserWithEmailAndPassword(this.auth, email, password);
    await updateProfile(credential.user, { displayName });

    const tenantRef = doc(collection(this.firestore, 'tenants'));
    const userRef = doc(this.firestore, `users/${credential.user.uid}`);

    const batch = writeBatch(this.firestore);
    batch.set(tenantRef, {
      name: businessName,
      createdAt: serverTimestamp(),
      createdBy: credential.user.uid
    });
    batch.set(userRef, {
      uid: credential.user.uid,
      email,
      displayName,
      tenantId: tenantRef.id,
      role: 'owner'
    });
    await batch.commit();
  }

  async login(email: string, password: string): Promise<void> {
    await signInWithEmailAndPassword(this.auth, email, password);
  }

  async logout(): Promise<void> {
    await signOut(this.auth);
  }
}
