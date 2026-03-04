import { Component, input } from '@angular/core';
import { SvgIcon } from '../../UI/svg-icon/svg-icon';
import { Guideline } from '../../../models/guideline.model';

@Component({
  selector: 'app-guideline-card',
  imports: [SvgIcon],
  templateUrl: './guideline-card.html',
  styleUrl: './guideline-card.scss',
})
export class GuidelineCard {
  public guideline = input<Guideline>({ title: '', text: '' });
}
