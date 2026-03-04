import { Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Region } from '../../../models/regions.model';

@Component({
  selector: 'app-select-region',
  imports: [FormsModule],
  templateUrl: './select-region.html',
  styleUrl: './select-region.scss',
})
export class SelectRegion {
  public selectedRegionId = input<string | null>(null);
  public availableRegions = input<Region[]>([]);
  public onRegionChange = output<string>();

  public handleRegionChange(regionId: string) {
    this.onRegionChange.emit(regionId);
  }
}
