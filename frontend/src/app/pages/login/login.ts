


import { Component, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  email = '';
  password = '';
  message = '';
  isLoading = false;
  isSuccess = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  onLogin(): void {
    this.message = '';

    if (!this.email || !this.password) {
      this.message = 'Please enter your email and password.';
      return;
    }

    this.isLoading = true;
    this.cdr.detectChanges();

    this.authService.login({
      email: this.email,
      password: this.password
    }).subscribe({
      next: (response) => {
        this.isLoading = false;

        if (response.token) {
          this.authService.saveToken(response.token);
        }

        this.isSuccess = true;
        this.message = 'Login successful! Redirecting...';

        this.cdr.detectChanges();

        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        this.isLoading = false;
        this.isSuccess = false;
        this.message =
          error.error?.message || 'Login failed. Please try again.';

        this.cdr.detectChanges();
      }
    });
  }
}
