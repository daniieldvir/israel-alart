import { Component, computed, inject, signal } from '@angular/core';
import { ActivePanel } from '../../components/active-panel/active-panel';
import { Header } from '../../components/header/header';
import { HistoryPanel } from '../../components/history-panel/history-panel';
import {
  LocationGuidelinesComponent,
  REGION_KEY,
} from '../../components/location-guidelines/location-guidelines';
import { AlertService } from '../../services/alert-service';
import { AlertsStreamService } from '../../services/alerts-stream.service';

@Component({
  selector: 'app-dashboard',
  imports: [Header, ActivePanel, HistoryPanel, LocationGuidelinesComponent],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  private alertService = inject(AlertService);
  private alertsStream = inject(AlertsStreamService);

  public isAlerting = signal<boolean>(false);

  public locationGuidelines = computed(() => {
    const location = window.localStorage.getItem(REGION_KEY);
    if (location) {
      return JSON.parse(location);
    }
    return null;
  });

  public activeAlerts = this.alertService.activeAlerts;
  public recentAlerts = this.alertService.recentAlerts;
  public historyLoading = this.alertService.historyLoading;
  public historyError = this.alertService.historyError;

  ngOnInit() {
    this.fetchCurrentAlerts();
    this.fetchRecentHistory();
    this.alertsStream.connect();
  }

  ngOnDestroy() {
    this.alertsStream.disconnect();
  }

  private fetchCurrentAlerts() {
    this.alertService.fetchCurrentAlerts().subscribe((alerts) => {
      this.updateSystemStatus(alerts);
    });
  }

  private fetchRecentHistory() {
    this.alertService.fetchRecentHistory().subscribe();
  }

  updateSystemStatus(alerts: any[]) {
    if (alerts && alerts.length > 0) {
      if (!this.isAlerting()) {
        this.isAlerting.set(true);
      }
    } else {
      if (this.isAlerting()) {
        this.isAlerting.set(false);
      }
    }
  }
}
