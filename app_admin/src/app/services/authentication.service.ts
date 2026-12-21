import { Inject, Injectable } from '@angular/core';
import { tap } from 'rxjs';
import { BROWSER_STORAGE } from '../storage';
import { User } from '../models/user';
import { TripDataService } from './trip-data.service';

@Injectable({ providedIn: 'root' })
export class AuthenticationService {
  private readonly key = 'travlr-token';

  constructor(@Inject(BROWSER_STORAGE) private storage: Storage,
              private tripDataService: TripDataService) {}

  getToken(): string { return this.storage.getItem(this.key) || ''; }
  saveToken(token: string): void { this.storage.setItem(this.key, token); }
  logout(): void { this.storage.removeItem(this.key); }

  // Decode for display and expiry checks only; Express verifies the signature.
  private payload(): (User & { exp: number }) | null {
    try {
      const part = this.getToken().split('.')[1];
      if (!part) return null;
      const base64 = part.replace(/-/g, '+').replace(/_/g, '/');
      const bytes = Uint8Array.from(atob(base64), char => char.charCodeAt(0));
      const value = JSON.parse(new TextDecoder().decode(bytes));
      if (typeof value.exp !== 'number' || typeof value.email !== 'string' || typeof value.name !== 'string') return null;
      return value;
    } catch { return null; }
  }

  isLoggedIn(): boolean {
    const payload = this.payload();
    return !!payload && payload.exp > Date.now() / 1000;
  }

  getCurrentUser(): User | null {
    return this.isLoggedIn() ? this.payload() : null;
  }

  login(user: User, password: string) {
    return this.tripDataService.login(user, password).pipe(tap(response => this.saveToken(response.token)));
  }

  register(user: User, password: string) {
    return this.tripDataService.register(user, password).pipe(tap(response => this.saveToken(response.token)));
  }
}
