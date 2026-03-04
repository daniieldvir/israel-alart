import { Component, computed, input } from '@angular/core';
import type {
  ApexAxisChartSeries,
  ApexChart,
  ApexDataLabels,
  ApexFill,
  ApexGrid,
  ApexPlotOptions,
  ApexStroke,
  ApexTooltip,
  ApexXAxis,
  ApexYAxis,
} from 'ng-apexcharts';
import { NgApexchartsModule } from 'ng-apexcharts';

@Component({
  selector: 'app-hours-chart',
  standalone: true,
  imports: [NgApexchartsModule],
  template: `
    <apx-chart
      [series]="chartSeries()"
      [chart]="hoursChart.chart"
      [colors]="hoursChart.colors"
      [plotOptions]="hoursChart.plotOptions"
      [fill]="hoursChart.fill"
      [dataLabels]="hoursChart.dataLabels"
      [stroke]="hoursChart.stroke"
      [xaxis]="hoursChart.xaxis"
      [yaxis]="hoursChart.yaxis"
      [grid]="hoursChart.grid"
      [tooltip]="hoursChart.tooltip"
    ></apx-chart>
  `,
})
export class HoursChartComponent {
  public recentAlerts = input<any[]>([]);

  public hoursChart: {
    chart: ApexChart;
    colors: string[];
    plotOptions: ApexPlotOptions;
    dataLabels: ApexDataLabels;
    stroke: ApexStroke;
    xaxis: ApexXAxis;
    yaxis: ApexYAxis;
    grid: ApexGrid;
    fill: ApexFill;
    tooltip: ApexTooltip;
  } = {
    chart: {
      type: 'bar' as const,
      height: 380,
      fontFamily: "'Rubik', system-ui, sans-serif",
      toolbar: { show: false },
      background: 'transparent',
    },
    colors: ['#ef4444'],
    plotOptions: { bar: { borderRadius: 6, columnWidth: '55%' } },
    dataLabels: { enabled: false },
    stroke: { width: 0 },
    xaxis: {
      categories: Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, '0') + ':00'),
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: { style: { colors: '#64748b', fontSize: '11px', fontWeight: 500 }, rotate: -45 },
    },
    yaxis: { labels: { style: { colors: '#64748b', fontSize: '12px', fontWeight: 500 } } },
    grid: {
      borderColor: '#e2e8f0',
      strokeDashArray: 4,
      xaxis: { lines: { show: false } },
      yaxis: { lines: { show: true } },
    },
    fill: {
      type: 'gradient',
      gradient: {
        shade: 'light',
        type: 'vertical',
        shadeIntensity: 0.5,
        gradientToColors: ['#ff6b00'],
        inverseColors: true,
        opacityFrom: 1,
        opacityTo: 1,
        stops: [0, 100],
      },
    },
    tooltip: {
      theme: 'light',
      y: { formatter: (val: number) => val + ' התראות' },
      style: { fontSize: '13px', fontFamily: "'Rubik', sans-serif" },
    },
  };

  public chartSeries = computed<ApexAxisChartSeries>(() => {
    const alerts = this.recentAlerts();
    const byHour = new Array(24).fill(0);

    for (const alert of alerts) {
      if (alert.seenAt) {
        const hour = new Date(alert.seenAt).getHours();
        byHour[hour]++;
      }
    }

    return [{ name: 'התראות', data: byHour }];
  });
}
