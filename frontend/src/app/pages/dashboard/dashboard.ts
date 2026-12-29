
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from '../../auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard {
  userName = 'User';

  rating = 0;
  comment = '';
  feedbackLoading = false;
  feedbackMessage = '';
  feedbackError = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private http: HttpClient
  ) {}

  logout(): void {
    this.authService.logout().subscribe({
      next: () => {
        this.router.navigate(['/login']);
      },
      error: (error) => {
        console.error('Logout tracking error:', error);
        this.router.navigate(['/login']);
      }
    });
  }

  selectRating(value: number): void {
    this.rating = value;
    this.feedbackMessage = '';
  }

  submitFeedback(): void {
    if (this.rating < 1 || this.rating > 5) {
      this.feedbackError = true;
      this.feedbackMessage = 'Please select a star rating.';
      return;
    }

    const token = this.authService.getToken();

    if (!token) {
      this.feedbackError = true;
      this.feedbackMessage = 'Please login again to submit feedback.';
      return;
    }

    this.feedbackLoading = true;
    this.feedbackMessage = '';
    this.feedbackError = false;

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    this.http.post(
      'https://smart-wall-backend.vercel.app/api/analytics/feedback',
      {
        rating: this.rating,
        comment: this.comment.trim()
      },
      { headers }
    ).subscribe({
      next: () => {
        this.feedbackLoading = false;
        this.feedbackError = false;
        this.feedbackMessage = 'Thank you! Your feedback has been submitted.';
        this.rating = 0;
        this.comment = '';
      },
      error: (error) => {
        console.error('Feedback Submission Error:', error);
        this.feedbackLoading = false;
        this.feedbackError = true;
        this.feedbackMessage =
          error?.error?.message || 'Unable to submit feedback. Please try again.';
      }
    });
  }
}
