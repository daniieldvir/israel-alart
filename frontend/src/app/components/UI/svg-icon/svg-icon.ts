import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, inject, input, signal, SimpleChanges } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-svg-icon',
  imports: [CommonModule],
  templateUrl: './svg-icon.html',
  styleUrls: ['./svg-icon.scss'],
  host: {
    style: 'display: inline-flex; align-items: center; justify-content: center; line-height: 0;',
  },
})
export class SvgIcon {
  public url = input<string>('');
  public color = input<string>('currentColor');
  public size = input<string>('24px');

  public svgContent = signal<SafeHtml>('');

  private http = inject(HttpClient);
  private sanitizer = inject(DomSanitizer);

  ngOnChanges(changes: SimpleChanges) {
    if (changes['url'] && this.url) {
      this.loadSvg(this.url());
    }
  }

  private loadSvg(url: string) {
    this.http.get(url, { responseType: 'text' }).subscribe({
      next: (svg) => {
        // מסיר כל הגדרת style גלובלית שהזרקנו קודם בטעות
        const cleanSvg = svg.replace(/<style[\s\S]*?<\/style>/gi, '');
        this.svgContent.set(this.sanitizer.bypassSecurityTrustHtml(cleanSvg));
      },
    });
  }
}
