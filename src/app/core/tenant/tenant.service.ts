import { Injectable, signal } from '@angular/core';
import { Tenant } from '../models/tenant.model';

@Injectable({ providedIn: 'root' })
export class TenantService {
  private readonly _currentTenant = signal<Tenant | null>(null);
  readonly currentTenant = this._currentTenant.asReadonly();

  setTenant(tenant: Tenant | null): void {
    this._currentTenant.set(tenant);
  }

  get tenantId(): string | null {
    return this._currentTenant()?.id ?? null;
  }
}
