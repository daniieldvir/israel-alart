import { Component, input, model } from '@angular/core';
import { Alert } from '../../models/alert.model';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-regions-popup',
  imports: [DatePipe],
  templateUrl: './regions-popup.html',
  styleUrl: './regions-popup.scss',
})
export class RegionsPopup {
  public selectedAlert = input<Alert | null>(null);
  public isOpen = model<boolean>(false);

  public closeModal() {
    this.isOpen.set(false);
  }
}
