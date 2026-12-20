import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Color {
  name: string;
  hex: string;
  rgb: string;
  contrastColor: string;
}

/**
 * Theme modes shared by the three Rightful ID apps (console, login, My Account).
 * Named RidThemeMode so it does not clash with the label policy's ThemeMode.
 */
export type RidThemeMode = 'system' | 'light' | 'dark' | 'amoled';

export const RID_THEME_MODES: RidThemeMode[] = ['system', 'light', 'dark', 'amoled'];
const RID_THEME_KEY = 'rid_theme';
/** the console's older preference, written as dark-theme / light-theme */
const LEGACY_THEME_KEY = 'theme';
const ONE_YEAR_SECONDS = 31536000;

function isMode(value: unknown): value is RidThemeMode {
  return typeof value === 'string' && (RID_THEME_MODES as string[]).includes(value);
}

/**
 * Holds the theme choice (system, light, dark, AMOLED), stores it in the shared
 * rid_theme cookie and in localStorage, and puts it on <html>:
 *   class "dark" for dark and AMOLED (and for system when the device prefers dark),
 *   class "amoled" for AMOLED, data-theme = light | dark | amoled.
 * isDarkTheme still drives the console's own dark-theme / light-theme classes
 * (see AppComponent), so Angular Material follows.
 * src/assets/brand/rid-theme-boot.js applies the same rules before Angular starts.
 */
@Injectable()
export class ThemeService {
  private readonly _mode: BehaviorSubject<RidThemeMode>;
  public readonly mode$: Observable<RidThemeMode>;

  private readonly _darkTheme: BehaviorSubject<boolean>;
  public readonly isDarkTheme: Observable<boolean>;
  public loading: boolean = false;

  private readonly media: MediaQueryList | null = null;

  constructor() {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      this.media = window.matchMedia('(prefers-color-scheme: dark)');
    }

    const stored = this.readStoredMode();
    if (!stored.fromRid) {
      // Keep the migrated choice in this browser, so the console's legacy key
      // (rewritten on every theme change) is not read again. The shared cookie
      // is only written when the person picks a theme.
      this.writeLocal(stored.mode);
    }

    this._mode = new BehaviorSubject<RidThemeMode>(stored.mode);
    this.mode$ = this._mode.asObservable();
    this._darkTheme = new BehaviorSubject<boolean>(this.resolveDark(stored.mode));
    this.isDarkTheme = this._darkTheme.asObservable();
    this.applyToDocument();

    const onSystemChange = () => {
      if (this._mode.value === 'system') {
        this.applyToDocument();
      }
    };
    if (this.media) {
      if (typeof this.media.addEventListener === 'function') {
        this.media.addEventListener('change', onSystemChange);
      } else if (typeof (this.media as any).addListener === 'function') {
        (this.media as any).addListener(onSystemChange);
      }
    }
  }

  public get mode(): RidThemeMode {
    return this._mode.value;
  }

  /** Pick a theme mode; stores it and applies it at once. */
  public setMode(mode: RidThemeMode): void {
    if (!isMode(mode)) {
      return;
    }
    this.writeCookie(mode);
    this.writeLocal(mode);
    this._mode.next(mode);
    this.applyToDocument();
  }

  /** Older API, kept for callers that only know light and dark. */
  public setDarkTheme(isDarkTheme: boolean): void {
    this.setMode(isDarkTheme ? 'dark' : 'light');
  }

  private resolveDark(mode: RidThemeMode): boolean {
    if (mode === 'dark' || mode === 'amoled') {
      return true;
    }
    if (mode === 'light') {
      return false;
    }
    return !!this.media?.matches;
  }

  private applyToDocument(): void {
    const mode = this._mode.value;
    const dark = this.resolveDark(mode);
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      root.classList.toggle('dark', dark);
      root.classList.toggle('amoled', mode === 'amoled');
      root.setAttribute('data-theme', mode === 'amoled' ? 'amoled' : dark ? 'dark' : 'light');
      root.setAttribute('data-theme-mode', mode);
    }
    if (this._darkTheme.value !== dark) {
      this._darkTheme.next(dark);
    }
  }

  private readStoredMode(): { mode: RidThemeMode; fromRid: boolean } {
    const fromCookie = this.readCookie();
    if (fromCookie) {
      return { mode: fromCookie, fromRid: true };
    }
    const fromLocal = this.readLocal(RID_THEME_KEY);
    if (isMode(fromLocal)) {
      return { mode: fromLocal, fromRid: true };
    }
    const legacy = this.readLocal(LEGACY_THEME_KEY);
    if (legacy === 'light-theme') {
      return { mode: 'light', fromRid: false };
    }
    if (legacy === 'dark-theme') {
      return { mode: 'dark', fromRid: false };
    }
    return { mode: 'system', fromRid: false };
  }

  private readCookie(): RidThemeMode | null {
    try {
      const parts = document.cookie ? document.cookie.split(';') : [];
      for (const part of parts) {
        const p = part.trim();
        if (p.startsWith(RID_THEME_KEY + '=')) {
          const value = decodeURIComponent(p.substring(RID_THEME_KEY.length + 1));
          return isMode(value) ? value : null;
        }
      }
    } catch {
      // cookies unavailable
    }
    return null;
  }

  private writeCookie(mode: RidThemeMode): void {
    try {
      const host = window.location.hostname;
      let cookie = `${RID_THEME_KEY}=${encodeURIComponent(mode)}; Path=/; Max-Age=${ONE_YEAR_SECONDS}; SameSite=Lax`;
      if (window.location.protocol === 'https:') {
        cookie += '; Secure';
      }
      if (host === 'rightfulstack.com' || host.endsWith('.rightfulstack.com')) {
        cookie += '; Domain=.rightfulstack.com';
      }
      document.cookie = cookie;
    } catch {
      // cookies unavailable; localStorage still holds the choice
    }
  }

  private readLocal(key: string): string | null {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  private writeLocal(mode: RidThemeMode): void {
    try {
      window.localStorage.setItem(RID_THEME_KEY, mode);
    } catch {
      // storage unavailable
    }
  }
}
