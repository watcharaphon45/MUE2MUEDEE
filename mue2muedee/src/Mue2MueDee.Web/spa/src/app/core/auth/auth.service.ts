import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, map } from 'rxjs';
import { AuthUser, LoginResponse, StoreRole, UserStoreInfo } from './auth.models';
import { NotificationService } from '../notifications/notification.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly notifications = inject(NotificationService);
  private readonly apiUrl = '/api/auth';

  // Signals
  readonly currentUser = signal<AuthUser | null>(this.getStoredUser());
  readonly currentStore = signal<UserStoreInfo | null>(this.getStoredStore());
  readonly availableStores = signal<UserStoreInfo[]>(this.getStoredAvailableStores());
  readonly accessToken = signal<string | null>(localStorage.getItem('mue2_access_token'));
  readonly refreshToken = signal<string | null>(localStorage.getItem('mue2_refresh_token'));
  readonly expiresAt = signal<string | null>(localStorage.getItem('mue2_expires_at'));

  // Computed
  readonly isAuthenticated = computed(() =>
    !!this.accessToken() && !!this.currentUser() && !this.isSessionExpired()
  );
  readonly currentRole = computed<StoreRole | null>(() => {
    const raw: any = this.currentStore()?.role;
    if (raw === 1 || raw === '1' || raw === 'Owner' || raw === 'OWNER') return 'Owner';
    if (raw === 2 || raw === '2' || raw === 'Admin' || raw === 'ADMIN') return 'Admin';
    if (raw === 3 || raw === '3' || raw === 'Staff' || raw === 'STAFF') return 'Staff';
    return raw ?? null;
  });
  readonly isOwner = computed(() => this.currentRole() === 'Owner');
  readonly isAdmin = computed(() => this.currentRole() === 'Admin' || this.currentRole() === 'Owner');
  readonly isSuperAdmin = computed(() => this.currentUser()?.isSuperAdmin === true);

  login(usernameOrEmail: string, password: string, storeId?: string): Observable<LoginResponse> {
    const payload = { usernameOrEmail, password, storeId };
    return this.http.post<any>(`${this.apiUrl}/login`, payload).pipe(
      map(res => res.data ? res.data : res),
      tap(data => this.handleAuthSuccess(data))
    );
  }

  switchStore(storeId: string): Observable<LoginResponse> {
    return this.http.post<any>(`${this.apiUrl}/switch-store`, { storeId }).pipe(
      map(res => res.data ? res.data : res),
      tap(data => this.handleAuthSuccess(data))
    );
  }

  isSessionExpired(): boolean {
    const raw = this.expiresAt();
    if (!raw) return false;
    const timestamp = Date.parse(raw);
    if (Number.isNaN(timestamp)) return false;
    return Date.now() >= timestamp;
  }

  logout(): void {
    this.revokeRefreshTokenIfPresent();
    this.clearSessionState();
    this.router.navigate(['/login']);
  }

  expireSession(reason: 'expired' | 'idle'): void {
    if (!this.accessToken() && !this.currentUser()) return;

    this.revokeRefreshTokenIfPresent();
    this.clearSessionState();

    const message = reason === 'idle'
      ? 'ไม่มีการใช้งานเกิน 30 นาที ระบบออกจากระบบอัตโนมัติเพื่อความปลอดภัย'
      : 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่';
    this.notifications.warning(message);

    this.router.navigate(['/login'], { queryParams: { reason } });
  }

  private revokeRefreshTokenIfPresent(): void {
    const rt = this.refreshToken();
    if (rt) {
      this.http.post(`${this.apiUrl}/logout`, { refreshToken: rt }).subscribe({
        error: () => {}
      });
    }
  }

  private clearSessionState(): void {
    localStorage.removeItem('mue2_access_token');
    localStorage.removeItem('mue2_refresh_token');
    localStorage.removeItem('mue2_expires_at');
    localStorage.removeItem('mue2_last_activity');
    localStorage.removeItem('mue2_user');
    localStorage.removeItem('mue2_current_store');
    localStorage.removeItem('mue2_stores');

    this.currentUser.set(null);
    this.currentStore.set(null);
    this.availableStores.set([]);
    this.accessToken.set(null);
    this.refreshToken.set(null);
    this.expiresAt.set(null);
  }

  private handleAuthSuccess(res: LoginResponse): void {
    localStorage.setItem('mue2_access_token', res.accessToken);
    localStorage.setItem('mue2_refresh_token', res.refreshToken);
    localStorage.setItem('mue2_user', JSON.stringify(res.user));
    localStorage.setItem('mue2_stores', JSON.stringify(res.availableStores));
    localStorage.setItem('mue2_last_activity', Date.now().toString());

    if (res.expiresAt) {
      localStorage.setItem('mue2_expires_at', res.expiresAt);
      this.expiresAt.set(res.expiresAt);
    } else {
      localStorage.removeItem('mue2_expires_at');
      this.expiresAt.set(null);
    }

    this.accessToken.set(res.accessToken);
    this.refreshToken.set(res.refreshToken);
    this.currentUser.set(res.user);
    this.availableStores.set(res.availableStores);

    const activeStore = res.availableStores.find(s => s.storeId === res.currentStoreId) ?? null;

    this.currentStore.set(activeStore);
    if (activeStore) {
      localStorage.setItem('mue2_current_store', JSON.stringify(activeStore));
    } else {
      localStorage.removeItem('mue2_current_store');
    }
  }

  private getStoredUser(): AuthUser | null {
    try {
      const data = localStorage.getItem('mue2_user');
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }

  private getStoredStore(): UserStoreInfo | null {
    try {
      const data = localStorage.getItem('mue2_current_store');
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }

  private getStoredAvailableStores(): UserStoreInfo[] {
    try {
      const data = localStorage.getItem('mue2_stores');
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }
}
