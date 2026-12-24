import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from './auth.service';
import { SessionTimeoutService } from './session-timeout.service';
import { NotificationService } from '../notifications/notification.service';

describe('AuthService store context', () => {
  afterEach(() => localStorage.clear());

  it('clears a previously stored shop when a new session has no available shop', () => {
    localStorage.setItem('mue2_current_store', JSON.stringify({ storeId: 'old-shop', role: 'Owner' }));
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()] });
    const service = TestBed.inject(AuthService);
    const http = TestBed.inject(HttpTestingController);
    service.login('new-user', 'test').subscribe();
    http.expectOne('/api/auth/login').flush({ data: {
      accessToken: 'test-token', refreshToken: 'test-refresh',
      user: { id: 'new-user', username: 'new-user' }, availableStores: []
    } });
    expect(service.currentStore()).toBeNull();
    expect(service.currentRole()).toBeNull();
    expect(localStorage.getItem('mue2_current_store')).toBeNull();
    http.verify();
  });

  it('keeps Super Admin in platform mode until the server confirms a selected store', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()] });
    const service = TestBed.inject(AuthService);
    const http = TestBed.inject(HttpTestingController);
    const stores = [{ storeId: 'shop-1', storeName: 'Shop 1', storeCode: 'ONE', role: 'Owner' }];
    const response = { accessToken: 'platform-token', refreshToken: 'refresh-1',
      user: { id: 'admin', username: 'platform.admin', isSuperAdmin: true }, availableStores: stores };
    service.login('platform.admin', 'test').subscribe();
    http.expectOne('/api/auth/login').flush({ data: response });
    expect(service.availableStores().length).toBe(1);
    expect(service.isSuperAdmin()).toBe(true);
    expect(service.currentStore()).toBeNull();
    expect(localStorage.getItem('mue2_current_store')).toBeNull();
    service.switchStore('shop-1').subscribe();
    http.expectOne('/api/auth/switch-store').flush({ data: { ...response, accessToken: 'shop-token', currentStoreId: 'shop-1' } });
    expect(service.currentStore()?.storeId).toBe('shop-1');
    expect(service.accessToken()).toBe('shop-token');
    expect(service.isOwner()).toBe(true);
    http.verify();
  });

  it('marks session expired when expiresAt is in the past and clears session on expireSession', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([{ path: 'login', children: [] }]), provideHttpClient(), provideHttpClientTesting()] });
    const service = TestBed.inject(AuthService);
    const notifications = TestBed.inject(NotificationService);

    service.accessToken.set('token-1');
    service.currentUser.set({ id: 'u1', username: 'u1', email: 'u1@test.local', fullName: 'User 1' });
    service.expiresAt.set(new Date(Date.now() - 10_000).toISOString());

    expect(service.isSessionExpired()).toBe(true);
    expect(service.isAuthenticated()).toBe(false);

    service.expireSession('idle');
    expect(service.accessToken()).toBeNull();
    expect(service.currentUser()).toBeNull();
    expect(localStorage.getItem('mue2_access_token')).toBeNull();
    expect(notifications.items().some(item => item.kind === 'warning')).toBe(true);
  });

  it('auto-logs out when idle timeout elapses', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([{ path: 'login', children: [] }]), provideHttpClient(), provideHttpClientTesting()] });
    const auth = TestBed.inject(AuthService);
    const timeout = TestBed.inject(SessionTimeoutService);
    timeout.idleTimeoutMs = 30;

    auth.accessToken.set('token-idle');
    auth.currentUser.set({ id: 'u2', username: 'u2', email: 'u2@test.local', fullName: 'User 2' });
    auth.expiresAt.set(new Date(Date.now() + 60_000).toISOString());
    TestBed.flushEffects();

    await new Promise(resolve => setTimeout(resolve, 75));
    expect(auth.accessToken()).toBeNull();
    expect(auth.currentUser()).toBeNull();
  });
});
