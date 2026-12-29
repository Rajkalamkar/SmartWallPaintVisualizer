
import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { finalize } from 'rxjs/operators';

interface AnalyticsStatistics {
  totalUsers: number;
  totalDesigns: number;
  totalRoomUploads: number;
  totalSessions: number;
  averageSessionDuration: number;
  averageFeedbackRating: number;
  totalFeedback: number;
}

interface AnalyticsResponse {
  statistics: AnalyticsStatistics;
  recentUploads: any[];
  recentFeedback: any[];
}

@Component({
  selector: 'app-admin-analytics',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './admin-analytics.html',
  styleUrl: './admin-analytics.css'
})
export class AdminAnalytics implements OnInit {

  loading = false;
  errorMessage = '';
  lastUpdated: Date | null = null;

  statistics: AnalyticsStatistics = {
    totalUsers: 0,
    totalDesigns: 0,
    totalRoomUploads: 0,
    totalSessions: 0,
    averageSessionDuration: 0,
    averageFeedbackRating: 0,
    totalFeedback: 0
  };

  recentUploads: any[] = [];
  recentFeedback: any[] = [];

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadAnalytics();
  }

  loadAnalytics(): void {

    const token = localStorage.getItem('token');

    if (!token) {
      this.errorMessage = 'Please login as an administrator.';
      this.loading = false;
      this.cdr.detectChanges();
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    this.http.get<AnalyticsResponse>(
      'https://smart-wall-backend.vercel.app/api/admin/analytics',
      { headers }
    ).pipe(
      finalize(() => {
        this.loading = false;
        this.cdr.detectChanges();
      })
    ).subscribe({

      next: (response) => {

        this.statistics = response.statistics;

        this.recentUploads = response.recentUploads || [];

        this.recentFeedback = response.recentFeedback || [];

        this.lastUpdated = new Date();

        this.loading = false;

        this.cdr.detectChanges();

      },

      error: (error) => {

        console.error('Analytics Loading Error:', error);

        this.errorMessage =
          error?.error?.message ||
          'Unable to load analytics. Please check your admin access and backend server.';

        this.loading = false;

        this.cdr.detectChanges();

      }

    });
  }

  formatDuration(seconds: number): string {

    if (!seconds || seconds < 0) {
      return '0 min';
    }

    const hours = Math.floor(seconds / 3600);

    const minutes = Math.floor((seconds % 3600) / 60);

    if (hours > 0) {
      return `${hours} hr ${minutes} min`;
    }

    return `${minutes} min`;
  }

  getStars(rating: number): string {

    const safeRating = Math.max(
      0,
      Math.min(5, Math.round(rating))
    );

    return '★'.repeat(safeRating) +
      '☆'.repeat(5 - safeRating);
  }
}
