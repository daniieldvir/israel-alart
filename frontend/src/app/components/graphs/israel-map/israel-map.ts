import {
  Component,
  ElementRef,
  NgZone,
  OnChanges,
  OnDestroy,
  OnInit,
  SimpleChanges,
  ViewChild,
  input,
} from '@angular/core';
import * as L from 'leaflet';
import { getCoords } from './region-coords';

export interface MapAlert {
  name: string;
  count: number;
  lat: number;
  lng: number;
}

@Component({
  selector: 'app-israel-map',
  template: `<div #mapContainer class="israel-map-container"></div>`,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
      }
      .israel-map-container {
        width: 100%;
        height: 420px;
        border-radius: var(--radius-lg, 8px);
        overflow: hidden;
        border: 1px solid var(--border-color, #e2e8f0);
      }
      ::ng-deep .map-pin-container {
        background: transparent;
        border: none;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      ::ng-deep .pin-emoji {
        text-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
        transition: transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        transform-origin: bottom center;
      }
      ::ng-deep .map-pin-container:hover .pin-emoji {
        transform: scale(1.35) translateY(-4px);
      }
      ::ng-deep .map-pin-container:hover {
        z-index: 1000 !important;
      }
    `,
  ],
})
export class IsraelMapComponent implements OnInit, OnChanges, OnDestroy {
  @ViewChild('mapContainer', { static: true }) mapContainer!: ElementRef;

  // Raw alerts coming from parent component; aggregation to map points happens here
  public recentAlerts = input<any[]>([]);

  private map!: L.Map;
  private markers: L.Marker[] = [];

  constructor(private zone: NgZone) {}

  ngOnInit() {
    this.zone.runOutsideAngular(() => this.initMap());
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['alerts'] && this.map) {
      this.drawCircles();
    }
  }

  ngOnDestroy() {
    if (this.map) this.map.remove();
  }

  private initMap() {
    this.map = L.map(this.mapContainer.nativeElement, {
      center: [31.5, 34.9],
      zoom: 7,
      zoomControl: true,
      attributionControl: false,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://mt1.google.com/vt/lyrs=m&hl=iw&x={x}&y={y}&z={z}', {
      attribution: '© Google Maps',
      maxZoom: 18,
    }).addTo(this.map);

    L.control.attribution({ prefix: false }).addTo(this.map);

    if (this.recentAlerts().length > 0) this.drawCircles();
  }

  private drawCircles() {
    // Remove old markers
    this.markers.forEach((m) => m.remove());
    this.markers = [];

    const alertsByRegion = this.buildMapAlertsFromRecent();
    if (!alertsByRegion.length) return;

    const maxCount = Math.max(...alertsByRegion.map((a) => a.count));

    for (const alert of alertsByRegion) {
      const ratio = alert.count / maxCount;
      const size = 20 + ratio * 28;

      const icon = L.divIcon({
        html: `<div class="pin-emoji" style="font-size: ${size}px; line-height: ${size}px;">📍</div>`,
        className: 'map-pin-container',
        iconSize: [size, size],
        iconAnchor: [size / 2, size],
      });

      const marker = L.marker([alert.lat, alert.lng], { icon });

      marker.bindTooltip(`<strong>${alert.name}</strong><br/>${alert.count} פגיעות`, {
        direction: 'top',
        offset: [0, -size / 1.5],
        className: 'map-tooltip',
      });

      marker.addTo(this.map);
      this.markers.push(marker);
    }
  }

  // Build MapAlert array from raw recent alerts
  private buildMapAlertsFromRecent(): MapAlert[] {
    const regionCounts = new Map<string, number>();

    for (const alert of this.recentAlerts()) {
      if (alert?.data && Array.isArray(alert.data)) {
        for (const region of alert.data) {
          regionCounts.set(region, (regionCounts.get(region) ?? 0) + 1);
        }
      }
    }

    return IsraelMapComponent.fromRegionCounts(regionCounts);
  }

  // Utility function: create MapAlert from generic region counts
  public static fromRegionCounts(regionCounts: Map<string, number>): MapAlert[] {
    const result: MapAlert[] = [];
    for (const [name, count] of regionCounts.entries()) {
      const coords = getCoords(name);
      if (coords) result.push({ name, count, lat: coords[0], lng: coords[1] });
    }
    return result;
  }
}
