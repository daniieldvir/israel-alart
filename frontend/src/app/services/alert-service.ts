import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { catchError, map, of, tap } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AlertService {
  readonly BACKEND_URL = 'http://localhost:3000';

  activeAlerts = signal<any[]>([]);
  recentAlerts = signal<any[]>([]);
  historyLoading = signal<boolean>(true);
  historyError = signal<boolean>(false);

  constructor(private http: HttpClient) {}

  fetchCurrentAlerts() {
    return this.http.get<{ alerts: any[] }>(`${this.BACKEND_URL}/api/alerts/current`).pipe(
      map((res) => res.alerts || []),
      tap((alerts) => {
        this.activeAlerts.set(alerts);
      }),
      catchError((err) => {
        console.error('Failed to fetch current alerts:', err);
        this.activeAlerts.set([]);
        return of([]);
      }),
    );
  }

  fetchRecentHistory(force = false) {
    // If we already have history in memory and we didn't ask for "force refresh" – return the memory cache
    if (!force && this.recentAlerts().length > 0) {
      return of(this.recentAlerts());
    }

    this.historyLoading.set(true);
    this.historyError.set(false);

    return this.http.get<{ alerts: any[] }>(`${this.BACKEND_URL}/api/alerts/history`).pipe(
      map((res) => res.alerts ?? []),
      map((alerts) =>
        [...alerts].sort((a, b) => {
          const aTime = a.seenAt ? new Date(a.seenAt).getTime() : 0;
          const bTime = b.seenAt ? new Date(b.seenAt).getTime() : 0;
          return bTime - aTime;
        }),
      ),
      tap((sortedAlerts) => {
        this.recentAlerts.set(sortedAlerts);
        this.historyLoading.set(false);
      }),
      catchError((err) => {
        console.error('Failed to fetch history:', err);
        this.historyError.set(true);
        this.historyLoading.set(false);
        this.recentAlerts.set([]);
        return of([]);
      }),
    );
  }

  searchOfficialHistory(area: string) {
    const query = area.trim();
    if (!query) {
      return of<any[]>([]);
    }

    return this.http
      .get<{
        alerts: any[];
      }>(`${this.BACKEND_URL}/api/alerts/official-history`, { params: { area: query } })
      .pipe(
        map((res) => {
          const results = res.alerts || [];
          return results.sort(
            (a: any, b: any) => new Date(b.alertDate).getTime() - new Date(a.alertDate).getTime(),
          );
        }),
        catchError((err) => {
          console.error('Search official history failed:', err);
          return of<any[]>([]);
        }),
      );
  }
}
