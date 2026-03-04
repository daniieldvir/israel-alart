import { Component, signal } from '@angular/core';
import { LocationGuidelinesComponent } from '../location-guidelines/location-guidelines';
import { SvgIcon } from '../UI/svg-icon/svg-icon';
import { LinkButton } from './link-button/link-button';

@Component({
  selector: 'app-header',
  imports: [LocationGuidelinesComponent, SvgIcon, LinkButton],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  public currentTime = signal<string>('');
  private intervalId?: number;

  ngOnInit() {
    this.updateTime();
    this.intervalId = window.setInterval(() => this.updateTime(), 1000);
  }

  ngOnDestroy() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }

  private updateTime() {
    this.currentTime.set(
      new Date().toLocaleTimeString('he-IL', {
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
    );
  }
}
