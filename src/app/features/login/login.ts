import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly mode = signal<'login' | 'signup'>('login');
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  email = '';
  password = '';
  displayName = '';
  businessName = '';

  toggleMode(): void {
    this.mode.set(this.mode() === 'login' ? 'signup' : 'login');
    this.error.set(null);
  }

  async submit(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    try {
      if (this.mode() === 'signup') {
        await this.auth.signUp(this.email, this.password, this.displayName, this.businessName);
      } else {
        await this.auth.login(this.email, this.password);
      }
      await this.router.navigateByUrl('/dashboard');
    } catch (err) {
      this.error.set(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      this.loading.set(false);
    }
  }
}
