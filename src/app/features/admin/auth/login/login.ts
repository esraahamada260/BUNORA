import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../../core/services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private authService = inject(AuthService);
  private router = inject(Router);

  email = '';
  password = '';

  isLoading = signal(false);
  errorMessage = signal('');

  async handleLogin(): Promise<void> {
    if (!this.email.trim() || !this.password) {
      this.errorMessage.set('Please enter your email and password.');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    try {
      await this.authService.login(
        this.email.trim(),
        this.password
      );

      await this.router.navigateByUrl('/admin/dashboard');

    } catch (error: any) {
      console.error('Login error:', error);

      if (error.code === 'auth/invalid-credential') {
        this.errorMessage.set('Invalid email or password.');
      } else if (error.code === 'auth/too-many-requests') {
        this.errorMessage.set('Too many attempts. Please try again later.');
      } else if (error.code === 'auth/network-request-failed') {
        this.errorMessage.set('Network error. Please check your connection.');
      } else {
        this.errorMessage.set(
          error.message || 'Something went wrong. Please try again.'
        );
      }

    } finally {
      this.isLoading.set(false);
    }
  }
}
