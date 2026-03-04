import { DatePipe } from '@angular/common';
import { Component, computed, effect, input } from '@angular/core';
import { Alert } from '../../models/alert.model';
import { Panel } from '../UI/panel/panel';
import { SvgIcon } from '../UI/svg-icon/svg-icon';

@Component({
  selector: 'app-active-panel',
  imports: [DatePipe, Panel, SvgIcon],
  templateUrl: './active-panel.html',
  styleUrl: './active-panel.scss',
})
export class ActivePanel {
  public activeAlerts = input<Alert[]>([]);
  public isAlerting = input<boolean>(false);

  public statusText = computed<string>(() => {
    return this.isAlerting() ? 'התרעה פעילה!' : 'ללא התרעות';
  });

  constructor() {
    effect(() => {
      console.log(this.activeAlerts());
    });
  }
}
