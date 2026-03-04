import { Component, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { IconSvgInput } from '../../UI/button/button';
import { SvgIcon } from '../../UI/svg-icon/svg-icon';

@Component({
  selector: 'app-link-button',
  imports: [RouterLink, RouterLinkActive, SvgIcon],
  templateUrl: './link-button.html',
  styleUrl: './link-button.scss',
})
export class LinkButton {
  public path = input<string>('');
  public icon = input<IconSvgInput | null>(null);
  public text = input<string>('');
}
