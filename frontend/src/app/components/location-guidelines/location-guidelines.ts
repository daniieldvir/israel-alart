import { CommonModule, DatePipe } from '@angular/common';
import { Component, inject, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RegionGuidelinesResponse } from '../../models/guideline.model';
import { Region } from '../../models/regions.model';
import { GuidelinesService } from '../../services/guidelines.service';
import { Button } from '../UI/button/button';
import { SvgIcon } from '../UI/svg-icon/svg-icon';
import { GuidelineCard } from './guideline-card/guideline-card';
import { SelectRegion } from './select-region/select-region';

export const LOCATION_KEY = 'israel-alerts.lastLocation';
export const REGION_KEY = 'israel-alerts.selectedRegionId';

@Component({
  selector: 'app-location-guidelines',
  imports: [CommonModule, FormsModule, DatePipe, Button, SvgIcon, SelectRegion, GuidelineCard],
  templateUrl: './location-guidelines.html',
  styleUrl: './location-guidelines.scss',
})
export class LocationGuidelinesComponent {
  public regionSelected = output<string>();

  public isGeolocationSupported = signal<boolean>('geolocation' in navigator);
  public isTryingAutoLocation = signal(false);
  public manualMode = signal(false);

  public availableRegions = signal<Region[]>([
    { id: 'north', name: 'צפון' },
    { id: 'center', name: 'מרכז' },
    { id: 'south', name: 'דרום' },
  ]);

  public selectedRegionId = signal<string | null>(null);
  public guidelines = inject(GuidelinesService);

  ngOnInit() {
    if (typeof window === 'undefined') return;

    const savedRegionId = this.getLocal(REGION_KEY);
    if (savedRegionId) return this.selectRegion(savedRegionId);

    const savedLocation = this.getLocal(LOCATION_KEY);
    if (savedLocation) {
      const { lat, lng } = savedLocation as { lat: number; lng: number };
      if (typeof lat === 'number' && typeof lng === 'number') {
        this.guidelines.getByLocation(lat, lng);
      }
    }
  }

  useAutoLocation() {
    if (!this.isGeolocationSupported()) return this.manualMode.set(true);
    this.manualMode.set(false);

    this.isTryingAutoLocation.set(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords: { latitude: lat, longitude: lng } }) => {
        this.setLocal(LOCATION_KEY, { lat, lng });
        window.localStorage.removeItem(REGION_KEY);
        this.guidelines.getByLocation(lat, lng);
        this.isTryingAutoLocation.set(false);
      },
      () => {
        this.isTryingAutoLocation.set(false);
        this.manualMode.set(true);
      },
    );
  }

  switchToManual() {
    this.manualMode.set(true);
  }

  onRegionChange(regionId: string) {
    this.selectRegion(regionId);
  }

  get hasGuidelines() {
    return !!this.guidelines.data();
  }

  get regionGuidelines(): RegionGuidelinesResponse | null {
    return this.guidelines.data();
  }

  private selectRegion(regionId: string) {
    this.selectedRegionId.set(regionId);
    this.setLocal(REGION_KEY, regionId);
    window.localStorage.removeItem(LOCATION_KEY);
    this.guidelines.getByRegion(regionId);
    this.regionSelected.emit(regionId);
  }

  private getLocal(key: string) {
    try {
      const value = window.localStorage.getItem(key);
      return value ? JSON.parse(value) : null;
    } catch {
      return null;
    }
  }

  private setLocal(key: string, value: unknown) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }
}
