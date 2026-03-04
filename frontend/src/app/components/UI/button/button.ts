import { Component, input, output } from '@angular/core';
import { SvgIcon } from '../svg-icon/svg-icon';

export interface IconSvgInput {
  url: string;
  color: string;
  size: string;
}

@Component({
  selector: 'app-button',
  imports: [SvgIcon],
  templateUrl: './button.html',
  styleUrl: './button.scss',
})
export class Button {
  public label = input<string>('');
  public icon = input<IconSvgInput | null>(null);
  public onClick = output<void>();

  public handleClick() {
    this.onClick.emit();
  }
}
