import { DestroyRef, Injectable, effect, inject } from '@angular/core';
import { AuthService } from './auth.service';

const DEFAULT_IDLE_TIMEOUT_MS = 30 * 60 * 1000;
const ACTIVITY_THROTTLE_MS = 1000;
const LAST_ACTIVITY_KEY = 'mue2_last_activity';
const MAX_TIMEOUT_MS = 2_147_483_647;
const ACTIVITY_EVENTS = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll', 'click'] as const;

@Injectable({ providedIn: 'root' })
export class SessionTimeoutService {
  private readonly authService = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);

  idleTimeoutMs = DEFAULT_IDLE_TIMEOUT_MS;

  private idleTimer: ReturnType<typeof setTimeout> | null = null;
  private expiryTimer: ReturnType<typeof setTimeout> | null = null;
  private lastRecordedAt = 0;
  private listenersAttached = false;

  private readonly onActivity = (): void => {
    const now = Date.now();
    if (now - this.lastRecordedAt < ACTIVITY_THROTTLE_MS) return;
    this.recordActivity(now);
  };

  private readonly onStorage = (event: StorageEvent): void => {
    if (event.key === LAST_ACTIVITY_KEY && event.newValue) {
      const parsed = Number(event.newValue);
      if (!Number.isNaN(parsed) && parsed > this.lastRecordedAt) {
        this.lastRecordedAt = parsed;
        this.scheduleIdleTimer(parsed);
      }
      return;
    }

    if (event.key === 'mue2_access_token' && !event.newValue && this.authService.accessToken()) {
      this.authService.expireSession('expired');
    }
  };

  constructor() {
    effect(() => {
      const authenticated = this.authService.isAuthenticated();
      const expiresAt = this.authService.expiresAt();

      if (authenticated) {
        this.startWatching(expiresAt);
      } else {
        this.stopWatching();
      }
    });

    this.destroyRef.onDestroy(() => this.stopWatching());
  }

  recordActivity(now = Date.now()): void {
    this.lastRecordedAt = now;
    try {
      localStorage.setItem(LAST_ACTIVITY_KEY, String(now));
    } catch {
      // Ignore storage quota/restriction errors
    }
    this.scheduleIdleTimer(now);
  }

  private startWatching(expiresAt: string | null): void {
    if (!this.listenersAttached && typeof window !== 'undefined') {
      ACTIVITY_EVENTS.forEach(evt => window.addEventListener(evt, this.onActivity, { passive: true }));
      window.addEventListener('storage', this.onStorage);
      this.listenersAttached = true;
    }

    const storedActivity = Number(localStorage.getItem(LAST_ACTIVITY_KEY));
    const now = Date.now();
    if (!Number.isNaN(storedActivity) && storedActivity > 0 && now - storedActivity >= this.idleTimeoutMs) {
      this.authService.expireSession('idle');
      return;
    }

    const baseline = !Number.isNaN(storedActivity) && storedActivity > 0 ? storedActivity : now;
    this.lastRecordedAt = baseline;
    this.scheduleIdleTimer(baseline);
    this.scheduleExpiryTimer(expiresAt);
  }

  private stopWatching(): void {
    if (this.listenersAttached && typeof window !== 'undefined') {
      ACTIVITY_EVENTS.forEach(evt => window.removeEventListener(evt, this.onActivity));
      window.removeEventListener('storage', this.onStorage);
      this.listenersAttached = false;
    }
    this.clearIdleTimer();
    this.clearExpiryTimer();
  }

  private scheduleIdleTimer(lastActivityAt: number): void {
    this.clearIdleTimer();
    const remaining = Math.max(0, lastActivityAt + this.idleTimeoutMs - Date.now());
    const delay = Math.min(remaining, MAX_TIMEOUT_MS);

    this.idleTimer = setTimeout(() => {
      if (!this.authService.isAuthenticated()) return;
      const latest = Number(localStorage.getItem(LAST_ACTIVITY_KEY)) || this.lastRecordedAt;
      if (Date.now() - latest >= this.idleTimeoutMs) {
        this.authService.expireSession('idle');
      } else {
        this.scheduleIdleTimer(latest);
      }
    }, delay);
  }

  private scheduleExpiryTimer(expiresAt: string | null): void {
    this.clearExpiryTimer();
    if (!expiresAt) return;
    const expiryMs = Date.parse(expiresAt);
    if (Number.isNaN(expiryMs)) return;

    const remaining = Math.max(0, expiryMs - Date.now());
    const delay = Math.min(remaining, MAX_TIMEOUT_MS);

    this.expiryTimer = setTimeout(() => {
      if (!this.authService.accessToken()) return;
      if (this.authService.isSessionExpired()) {
        this.authService.expireSession('expired');
      } else {
        this.scheduleExpiryTimer(this.authService.expiresAt());
      }
    }, delay);
  }

  private clearIdleTimer(): void {
    if (this.idleTimer !== null) {
      clearTimeout(this.idleTimer);
      this.idleTimer = null;
    }
  }

  private clearExpiryTimer(): void {
    if (this.expiryTimer !== null) {
      clearTimeout(this.expiryTimer);
      this.expiryTimer = null;
    }
  }
}
