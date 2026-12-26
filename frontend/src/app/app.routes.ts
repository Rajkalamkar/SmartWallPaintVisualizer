
import { Routes } from '@angular/router';

import { Login } from './pages/login/login';
import { Register } from './pages/register/register';
import { Dashboard } from './pages/dashboard/dashboard';
import { Visualizer } from './pages/visualizer/visualizer';
import { SavedDesigns } from './pages/saved-designs/saved-designs';
import { Admin } from './pages/admin/admin';
import { AdminAnalytics } from './pages/admin-analytics/admin-analytics';

export const routes: Routes = [
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  { path: 'dashboard', component: Dashboard },
  { path: 'visualizer', component: Visualizer },
  { path: 'saved-designs', component: SavedDesigns },
  { path: 'admin', component: Admin },
  { path: 'admin/analytics', component: AdminAnalytics },
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: '**', redirectTo: 'login' }
];
