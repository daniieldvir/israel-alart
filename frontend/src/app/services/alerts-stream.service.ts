import { Injectable, signal } from '@angular/core';
import { Alert } from '../models/alert.model';
import { AlertService } from './alert-service';

@Injectable({ providedIn: 'root' })
export class AlertsStreamService {
  private source?: EventSource;
  isConnected = signal(false);

  constructor(private alertService: AlertService) {}

  connect() {
    if (this.source) {
      return;
    }

    this.source = new EventSource('http://localhost:3000/api/alerts/stream');

    this.source.onopen = () => {
      this.isConnected.set(true);
    };

    this.source.onmessage = (event) => {
      try {
        const alerts: Alert[] = JSON.parse(event.data);
        if (Array.isArray(alerts)) {
          this.alertService.activeAlerts.set(alerts);
        }
      } catch (e) {
        console.error('Failed to parse alerts SSE message', e, event.data);
      }
    };

    this.source.onerror = (err) => {
      console.error('Alerts SSE error', err);
      this.isConnected.set(false);
    };
  }

  disconnect() {
    if (this.source) {
      this.source.close();
      this.source = undefined;
      this.isConnected.set(false);
    }
  }
}
