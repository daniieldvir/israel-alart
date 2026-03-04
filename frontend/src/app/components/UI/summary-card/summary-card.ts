import { Component, input } from '@angular/core';
import { IconSvgInput } from '../button/button';
import { SvgIcon } from '../svg-icon/svg-icon';

export type SummaryCardVariant = 'orange' | 'red' | 'green';

@Component({
  selector: 'app-summary-card',
  imports: [SvgIcon],
  templateUrl: './summary-card.html',
  styleUrl: './summary-card.scss',
})
export class SummaryCard {
  public data = input<any>();
  public label = input<string>();
  public icon = input<IconSvgInput | null>(null);
  public variant = input<SummaryCardVariant>('orange');
}
