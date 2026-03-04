import { Routes } from '@angular/router';
import { Dashboard } from './pages/dashboard/dashboard';
import { Statistics } from './pages/statistics/statistics';

export const routes: Routes = [
  {
    path: '',
    component: Dashboard,
  },
  {
    path: 'statistics',
    component: Statistics,
  },
];
