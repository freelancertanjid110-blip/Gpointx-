/**
 * Central Cloud Database Synchronization Client
 * Synchronizes local state in real-time with the central server across all mobile phones, tablets, and desktop devices.
 * Automatically handles Cloudflare Pages, remote devices, and local applet instances.
 */

import { storage } from './storage';
import { UserProfile } from '../types';

export type SyncStatus = 'synced' | 'syncing' | 'offline' | 'error';

export const DEFAULT_CLOUD_BACKEND_URL = 'https://ais-pre-qulme2mncvqpqeb5tw754a-62132381425.asia-southeast1.run.app';

class ApiSyncService {
  private currentVersion: number = 0;
  private status: SyncStatus = 'syncing';
  private lastSyncedTime: Date | null = null;
  private pollingTimer: any = null;
  private isSyncing: boolean = false;
  private listeners: Set<(status: SyncStatus, lastTime: Date | null, version: number) => void> = new Set();
  private lastErrorMessage: string | null = null;
  private activeBaseUrl: string = '';

  public subscribe(cb: (status: SyncStatus, lastTime: Date | null, version: number) => void) {
    this.listeners.add(cb);
    cb(this.status, this.lastSyncedTime, this.currentVersion);
    return () => {
      this.listeners.delete(cb);
    };
  }

  private notify() {
    this.listeners.forEach(cb => cb(this.status, this.lastSyncedTime, this.currentVersion));
  }

  public getStatus() {
    return {
      status: this.status,
      lastSyncedTime: this.lastSyncedTime,
      version: this.currentVersion,
      lastError: this.lastErrorMessage,
      serverUrl: this.getBaseUrl() || '(Same Domain Server / লোকাল সার্ভার)',
    };
  }

  public getBaseUrl(): string {
    if (typeof window === 'undefined') return '';
    // 1. Check if user configured a custom cloud server URL in settings
    const custom = localStorage.getItem('gp_cloud_server_url');
    if (custom && custom.trim()) {
      return custom.trim().replace(/\/+$/, '');
    }

    // 2. Check if running on external static host like Cloudflare Pages (*.pages.dev), Workers (*.workers.dev), or custom domain
    const hostname = window.location.hostname;
    const isDirectAppletHost = 
      hostname === 'localhost' || 
      hostname === '127.0.0.1' || 
      hostname.endsWith('.run.app') || 
      hostname.includes('ais-');

    if (!isDirectAppletHost) {
      // Running on Cloudflare Pages, custom domain, or mobile device pointing to static host
      return DEFAULT_CLOUD_BACKEND_URL;
    }

    return this.activeBaseUrl;
  }

  public getApiUrl(subpath: string): string {
    const base = this.getBaseUrl();
    const cleanPath = subpath.startsWith('/') ? subpath : `/${subpath}`;
    return base ? `${base}${cleanPath}` : cleanPath;
  }

  public setCustomServerUrl(url: string) {
    if (typeof window !== 'undefined') {
      const clean = (url || '').trim().replace(/\/+$/, '');
      if (clean) {
        localStorage.setItem('gp_cloud_server_url', clean);
      } else {
        localStorage.removeItem('gp_cloud_server_url');
      }
      this.pullFromServer();
    }
  }

  /**
   * Initializes real-time synchronization loop
   */
  public init() {
    // 1. Initial pull
    this.pullFromServer();

    // 2. Poll server version every 2.5 seconds for instant multi-device sync
    if (this.pollingTimer) clearInterval(this.pollingTimer);
    this.pollingTimer = setInterval(() => {
      this.checkServerVersion();
    }, 2500);

    // 3. Listen to online/offline network events & tab visibility
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        this.status = 'syncing';
        this.notify();
        this.pullFromServer();
      });
      window.addEventListener('offline', () => {
        this.status = 'offline';
        this.notify();
      });
      // Whenever user switches back to this tab on mobile or computer, check immediately
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          this.checkServerVersion();
        }
      });
    }
  }

  /**
   * Pull the complete authoritative database from the server
   */
  public async pullFromServer(): Promise<boolean> {
    if (this.isSyncing) return false;
    this.isSyncing = true;
    this.status = 'syncing';
    this.notify();

    try {
      let targetUrl = this.getApiUrl('/api/database');
      let res = await fetch(targetUrl, {
        headers: { 'Accept': 'application/json' },
      });

      const contentType = res.headers.get('content-type') || '';
      // If relative endpoint returned 404 or HTML (e.g. running on Cloudflare Pages), fallback to live Cloud Run backend
      if ((!res.ok || contentType.includes('text/html')) && !this.getBaseUrl()) {
        console.log('[Cloud Sync] Static domain detected without /api. Switching to Cloud Central Server...');
        this.activeBaseUrl = DEFAULT_CLOUD_BACKEND_URL;
        targetUrl = this.getApiUrl('/api/database');
        res = await fetch(targetUrl, {
          headers: { 'Accept': 'application/json' },
        });
      }

      if (!res.ok) {
        throw new Error(`Server returned status ${res.status}`);
      }

      const dbData = await res.json();
      if (dbData && typeof dbData === 'object' && dbData.version !== undefined) {
        this.currentVersion = dbData.version;
        this.lastSyncedTime = new Date();
        this.status = 'synced';
        this.lastErrorMessage = null;

        // Apply to local storage engine
        storage.applyServerSnapshot(dbData);

        // Notify UI components across the app to update live
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('gp_cloud_data_synced', { detail: { version: dbData.version } }));
          window.dispatchEvent(new Event('storage'));
        }
      }

      this.isSyncing = false;
      this.notify();
      return true;
    } catch (err: any) {
      console.warn('[Cloud Sync] Failed to fetch server database:', err);
      this.status = navigator?.onLine === false ? 'offline' : 'error';
      this.lastErrorMessage = err?.message || 'সিঙ্ক ব্যর্থ হয়েছে';
      this.isSyncing = false;
      this.notify();
      return false;
    }
  }

  /**
   * Check if server has newer version without transferring large payload
   */
  public async checkServerVersion(): Promise<void> {
    if (this.isSyncing) return;
    try {
      let targetUrl = this.getApiUrl('/api/database/version');
      let res = await fetch(targetUrl, {
        headers: { 'Accept': 'application/json' },
      });

      const contentType = res.headers.get('content-type') || '';
      if ((!res.ok || contentType.includes('text/html')) && !this.getBaseUrl()) {
        this.activeBaseUrl = DEFAULT_CLOUD_BACKEND_URL;
        targetUrl = this.getApiUrl('/api/database/version');
        res = await fetch(targetUrl, {
          headers: { 'Accept': 'application/json' },
        });
      }

      if (res.ok) {
        const { version } = await res.json();
        if (typeof version === 'number') {
          if (version > this.currentVersion) {
            console.log(`[Cloud Sync] Newer version detected on server (local: ${this.currentVersion}, server: ${version}). Pulling update...`);
            await this.pullFromServer();
          } else {
            this.status = 'synced';
            this.notify();
          }
        }
      }
    } catch (err) {
      if (navigator?.onLine === false) {
        this.status = 'offline';
        this.notify();
      }
    }
  }

  /**
   * Push a collection update to the central server database
   */
  public async pushUpdate(
    entity: string,
    data: any,
    performingUser: UserProfile,
    action: string,
    details?: string,
    entityId?: string
  ): Promise<{ success: boolean; message?: string }> {
    try {
      this.status = 'syncing';
      this.notify();

      let targetUrl = this.getApiUrl('/api/database/update');
      const payload = {
        entity,
        data,
        performingUser: {
          uid: performingUser.uid,
          name: performingUser.name,
          role: performingUser.role,
          username: performingUser.username,
        },
        action,
        details,
        entityId,
      };

      let res = await fetch(targetUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const contentType = res.headers.get('content-type') || '';
      if ((!res.ok || contentType.includes('text/html')) && !this.getBaseUrl()) {
        this.activeBaseUrl = DEFAULT_CLOUD_BACKEND_URL;
        targetUrl = this.getApiUrl('/api/database/update');
        res = await fetch(targetUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
          body: JSON.stringify(payload),
        });
      }

      const result = await res.json();

      if (!res.ok) {
        this.status = 'error';
        this.lastErrorMessage = result.error || 'সার্ভারে সংরক্ষণ ব্যর্থ হয়েছে';
        this.notify();
        return { success: false, message: result.error || 'সার্ভার রিকোয়েস্ট ব্যর্থ হয়েছে' };
      }

      if (result.version) {
        this.currentVersion = result.version;
      }
      this.lastSyncedTime = new Date();
      this.status = 'synced';
      this.lastErrorMessage = null;
      this.notify();

      return { success: true };
    } catch (err: any) {
      console.error('[Cloud Sync] Failed to push update to server:', err);
      this.status = 'error';
      this.lastErrorMessage = err?.message || 'নেটওয়ার্ক সংযোগ সমস্যা';
      this.notify();
      return { success: false, message: 'সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি।' };
    }
  }

  /**
   * Push full batch snapshot
   */
  public async pushBatch(
    updates: Record<string, any>,
    performingUser: UserProfile
  ): Promise<boolean> {
    try {
      this.status = 'syncing';
      this.notify();

      let targetUrl = this.getApiUrl('/api/database/batch-sync');
      const payload = {
        updates,
        performingUser: {
          uid: performingUser.uid,
          name: performingUser.name,
          role: performingUser.role,
        },
        clientVersion: this.currentVersion,
      };

      let res = await fetch(targetUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const contentType = res.headers.get('content-type') || '';
      if ((!res.ok || contentType.includes('text/html')) && !this.getBaseUrl()) {
        this.activeBaseUrl = DEFAULT_CLOUD_BACKEND_URL;
        targetUrl = this.getApiUrl('/api/database/batch-sync');
        res = await fetch(targetUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
          body: JSON.stringify(payload),
        });
      }

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Batch sync failed');
      }

      const json = await res.json();
      if (json.version) {
        this.currentVersion = json.version;
      }
      this.lastSyncedTime = new Date();
      this.status = 'synced';
      this.notify();
      return true;
    } catch (e: any) {
      this.status = 'error';
      this.lastErrorMessage = e.message;
      this.notify();
      return false;
    }
  }
}

export const apiSync = new ApiSyncService();
