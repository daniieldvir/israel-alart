import { Component, computed, effect, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HoursChartComponent } from '../../components/graphs/hours-chart/hours-chart';
import { IsraelMapComponent } from '../../components/graphs/israel-map/israel-map';
import { TopRegionsListComponent } from '../../components/graphs/top-regions-list/top-regions-list';
import { Panel } from '../../components/UI/panel/panel';
import { SummaryCard } from '../../components/UI/summary-card/summary-card';
import { SvgIcon } from '../../components/UI/svg-icon/svg-icon';
import { AlertService } from '../../services/alert-service';

@Component({
  selector: 'app-statistics',
  imports: [
    Panel,
    IsraelMapComponent,
    RouterLink,
    SvgIcon,
    SummaryCard,
    TopRegionsListComponent,
    HoursChartComponent,
  ],
  templateUrl: './statistics.html',
  styleUrl: './statistics.scss',
})
export class Statistics implements OnInit {
  private alertService = inject(AlertService);
  public recentAlerts = this.alertService.recentAlerts;

  public totalAlerts = 0;
  public trendPercent = signal(0);
  public trendDir = signal<'up' | 'down' | 'eq'>('eq');
  public topRegion = { name: '-', count: 0 };
  public quietDuration = '0 דקות';

  public trendIcon = computed(() => {
    const dir = this.trendDir();
    if (dir === 'up') {
      return { url: 'assets/svg/trend-up.svg', color: 'var(--color-success)', size: '22px' };
    } else if (dir === 'down') {
      return { url: 'assets/svg/trend-down.svg', color: 'var(--color-danger)', size: '22px' };
    } else {
      return { url: 'assets/svg/trend.svg', color: 'var(--text-muted)', size: '22px' };
    }
  });

  ngOnInit() {
    this.alertService.fetchRecentHistory().subscribe();
  }

  constructor() {
    effect(() => {
      const alerts = this.recentAlerts() as any[];
      if (alerts && alerts.length > 0) {
        this.totalAlerts = alerts.length;
        this.updateSummaryStats(alerts);
      }
    });
  }

  private updateSummaryStats(alerts: any[]) {
    const now = new Date().getTime();
    this.updateQuietDuration(alerts, now);
    this.updateTrend(alerts, now);
    this.updateTopRegion(alerts);
  }

  private updateQuietDuration(alerts: any[], now: number) {
    const sortedAlerts = [...alerts].sort(
      (a, b) => new Date(b.seenAt).getTime() - new Date(a.seenAt).getTime(),
    );
    if (sortedAlerts.length === 0) {
      this.quietDuration = '0 דקות';
      return;
    }

    const msSince = now - new Date(sortedAlerts[0].seenAt).getTime();
    const minutesSince = Math.floor(msSince / 60000);
    if (minutesSince < 60) {
      this.quietDuration = minutesSince + ' דקות';
    } else {
      const hours = Math.floor(minutesSince / 60);
      this.quietDuration = hours + (hours === 1 ? ' שעה' : ' שעות');
    }
  }

  private updateTrend(alerts: any[], now: number) {
    const msIn24h = 24 * 60 * 60 * 1000;
    let alerts24h = 0;
    let alertsPrev24h = 0;

    for (const alert of alerts) {
      if (!alert.seenAt) continue;
      const t = new Date(alert.seenAt).getTime();
      const delta = now - t;

      if (delta <= msIn24h && delta >= 0) {
        alerts24h++;
      } else if (delta <= 2 * msIn24h && delta > msIn24h) {
        alertsPrev24h++;
      }
    }

    // No alerts at all in the last 48h
    if (alerts24h === 0 && alertsPrev24h === 0) {
      this.trendPercent.set(0);
      this.trendDir.set('eq');
      return;
    }

    // Only activity in the last 24h -> 100% up from zero
    if (alertsPrev24h === 0) {
      this.trendPercent.set(100);
      this.trendDir.set('up');
      return;
    }

    // Both windows have activity – compare them
    const diff = alerts24h - alertsPrev24h;
    const ratio = (diff / alertsPrev24h) * 100;
    this.trendPercent.set(Math.abs(Math.round(ratio)));

    if (diff > 0) {
      this.trendDir.set('up');
    } else if (diff < 0) {
      this.trendDir.set('down');
    } else {
      this.trendDir.set('eq');
    }
  }

  private updateTopRegion(alerts: any[]) {
    const currentByRegion = TopRegionsListComponent.buildRegionCounts(alerts);

    let maxCount = 0;
    let topRegionName = '-';
    for (const [name, count] of currentByRegion.entries()) {
      if (count > maxCount) {
        maxCount = count;
        topRegionName = name;
      }
    }
    this.topRegion = { name: topRegionName, count: maxCount };
  }
}
