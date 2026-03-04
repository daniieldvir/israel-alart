import { DatePipe } from '@angular/common';
import { Component, effect, input, signal } from '@angular/core';
import { Alert } from '../../models/alert.model';
import { Panel } from '../UI/panel/panel';
import { RegionsPopup } from '../regions-popup/regions-popup';

@Component({
  selector: 'app-history-panel',
  imports: [DatePipe, Panel, RegionsPopup],
  templateUrl: './history-panel.html',
  styleUrl: './history-panel.scss',
})
export class HistoryPanel {
  public recentAlerts = input<Alert[]>([]);
  public historyLoading = input<boolean>(false);

  public selectedAlert = signal<Alert | null>(null);
  public isPopupOpen = signal<boolean>(false);

  openModal(alert: Alert) {
    this.selectedAlert.set(alert);
    this.isPopupOpen.set(true);
  }
}
