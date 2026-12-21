import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthenticationService } from '../services/authentication.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.component.html'
})
export class LoginComponent {
  credentials = { name: '', email: '', password: '' };
  registering = false;
  busy = false;
  formError = '';

  constructor(private router: Router, private auth: AuthenticationService) {}

  toggleMode(): void {
    this.registering = !this.registering;
    this.formError = '';
    this.credentials.password = '';
  }

  onSubmit(): void {
    if (this.busy) return;
    const { name, email, password } = this.credentials;
    this.busy = true;
    this.formError = '';
    const user = { name, email };
    const request = this.registering ? this.auth.register(user, password) : this.auth.login(user, password);
    request.subscribe({
      next: () => {
        this.busy = false;
        this.credentials.password = '';
        void this.router.navigate(['/']);
      },
      error: error => {
        this.busy = false;
        this.formError = error.error?.message || 'Unable to authenticate. Please try again.';
      }
    });
  }
}
