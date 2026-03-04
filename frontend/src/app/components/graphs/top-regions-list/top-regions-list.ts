import { Component, computed, input } from '@angular/core';

export interface TopRegion {
  name: string;
  count: number;
  percent: number;
}

@Component({
  selector: 'app-top-regions-list',
  template:  `
  <div class="top-regions-list">
    @for (region of topRegions(); track region.name) {
      <div class="region-item">
        <div class="region-item__header">
          <span class="region-item__name">{{ region.name }}</span>
          <span class="region-item__count">{{ region.count }} <span>פגיעות</span></span>
        </div>
        <div class="region-item__progress-bg">
          <div class="region-item__progress-bar" [style.width.%]="region.percent"></div>
        </div>
      </div>
    }
  </div>
`,
  styles: [
    `
      .top-regions-list {
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
        padding: 1rem 0 0.5rem 0;
      }
      .region-item {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }
      .region-item__header {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .region-item__name {
        font-weight: 500;
        color: var(--text-main);
        font-size: 1rem;
      }
      .region-item__count {
        font-weight: 700;
        color: var(--color-danger);
        font-size: 1.1rem;
      }
      .region-item__count span {
        font-size: 0.75rem;
        color: var(--text-muted);
        font-weight: 400;
        margin-right: 4px;
      }
      .region-item__progress-bg {
        width: 100%;
        height: 8px;
        background-color: var(--color-danger-bg);
        border-radius: 999px;
        overflow: hidden;
      }
      .region-item__progress-bar {
        height: 100%;
        background: linear-gradient(90deg, #ff6b00, var(--color-danger));
        border-radius: 999px;
        transition: width 1s cubic-bezier(0.4, 0, 0.2, 1);
      }
    `,
  ],
})
export class TopRegionsListComponent {
  public recentAlerts = input<any[]>([]);

  public topRegions = computed(() => {
    const alerts = this.recentAlerts();
    if (!alerts || alerts.length === 0) return [];

    const regionCounts = TopRegionsListComponent.buildRegionCounts(alerts);

    const sortedRegions = Array.from(regionCounts.entries()).sort((a, b) => b[1] - a[1]);
    const maxCount = sortedRegions.length > 0 ? sortedRegions[0][1] : 1;

    return sortedRegions.slice(0, 5).map(([name, count]) => ({
      name,
      count,
      percent: (count / maxCount) * 100,
    }));
  });

  // Shared region counting logic so other components (like the statistics page)
  // can reuse the same behavior.
  public static buildRegionCounts(alerts: any[]): Map<string, number> {
    const regionCounts = new Map<string, number>();
    for (const alert of alerts) {
      if (alert?.data && Array.isArray(alert.data)) {
        for (const region of alert.data) {
          regionCounts.set(region, (regionCounts.get(region) ?? 0) + 1);
        }
      }
    }
    return regionCounts;
  }
}
