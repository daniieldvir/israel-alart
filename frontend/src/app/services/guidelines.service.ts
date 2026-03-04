import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { RegionGuidelinesResponse } from '../models/guideline.model';

@Injectable({ providedIn: 'root' })
export class GuidelinesService {
  readonly isLoading = signal(false);
  readonly error = signal<string | null>(null);
  readonly data = signal<RegionGuidelinesResponse | null>(null);

  constructor(private http: HttpClient) {}

  getByLocation(lat: number, lng: number) {
    this.isLoading.set(true);
    this.error.set(null);

    this.http
      .get<RegionGuidelinesResponse>('http://localhost:3000/api/guidelines', {
        params: { lat, lng },
      })
      .subscribe({
        next: (res) => {
          this.data.set(res);
          this.isLoading.set(false);
        },
        error: () => {
          this.error.set('לא ניתן לקבל הנחיות לפי מיקום.');
          this.isLoading.set(false);
        },
      });
  }

  getByRegion(regionId: string) {
    this.isLoading.set(true);
    this.error.set(null);

    this.http
      .get<RegionGuidelinesResponse>(`http://localhost:3000/api/regions/${regionId}/guidelines`)
      .subscribe({
        next: (res) => {
          this.data.set(res);
          this.isLoading.set(false);
        },
        error: () => {
          this.error.set('לא ניתן לקבל הנחיות לאזור שנבחר.');
          this.isLoading.set(false);
        },
      });
  }
}
