import { Component, OnDestroy } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { RidThemeMode, ThemeService } from 'src/app/services/theme.service';

interface ThemeOption {
  mode: RidThemeMode;
  labelKey: string;
}

/**
 * Theme switcher: a compact segmented control with four icon buttons
 * (system, light, dark, AMOLED black). Shared contract with the login app and
 * My Account, see ThemeService.
 */
@Component({
  selector: 'cnsl-theme-setting',
  templateUrl: './theme-setting.component.html',
  styleUrls: ['./theme-setting.component.scss'],
  standalone: false,
})
export class ThemeSettingComponent implements OnDestroy {
  public mode: RidThemeMode = 'system';
  public readonly options: ThemeOption[] = [
    { mode: 'system', labelKey: 'THEME.SYSTEM' },
    { mode: 'light', labelKey: 'THEME.LIGHT' },
    { mode: 'dark', labelKey: 'THEME.DARK' },
    { mode: 'amoled', labelKey: 'THEME.AMOLED' },
  ];
  private destroy$: Subject<void> = new Subject();

  constructor(public themeService: ThemeService) {
    themeService.mode$.pipe(takeUntil(this.destroy$)).subscribe((mode) => (this.mode = mode));
  }

  public ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  public select(mode: RidThemeMode): void {
    this.themeService.setMode(mode);
  }
}
