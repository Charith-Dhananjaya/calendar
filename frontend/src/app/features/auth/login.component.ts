import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MsalService, MsalBroadcastService } from '@azure/msal-angular';
import { AuthenticationResult, EventMessage, EventType, InteractionStatus } from '@azure/msal-browser';
import { filter } from 'rxjs/operators';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-slate-100 px-4">
      <div class="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden">
        <div class="p-8 text-center">
          <div class="mb-10">
            <h1 class="text-3xl font-bold text-slate-900 mb-2">Company X</h1>
            <p class="text-slate-500">Enterprise Authentication</p>
          </div>

          <div *ngIf="error" class="mb-6 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">
            {{ error }}
          </div>

          <button (click)="login()" [disabled]="loading"
            class="w-full py-4 bg-[#2F2F2F] hover:bg-black text-white font-semibold rounded-xl shadow-lg transition-all transform hover:scale-[1.02] flex items-center justify-center space-x-3">
            <svg class="w-6 h-6" viewBox="0 0 23 23" xmlns="http://www.w3.org/2000/svg">
              <path fill="#f3f3f3" d="M0 0h11v11H0zM12 0h11v11H12zM0 12h11v23H0zM12 12h11v11H12z"/>
              <path fill="#f3f3f3" d="M0 0h11v11H0zM12 0h11v11H12zM0 12h11v11H0zM12 12h11v11H12z"/>
            </svg>
            <span>Sign in with Microsoft</span>
          </button>

          <p class="mt-8 text-xs text-slate-400">
            Secure enterprise login powered by Microsoft Entra ID
          </p>
        </div>
      </div>
    </div>
  `
})
export class LoginComponent implements OnInit {
  private msalService = inject(MsalService);
  private msalBroadcastService = inject(MsalBroadcastService);
  private authService = inject(AuthService);
  private router = inject(Router);

  loading = false;
  error = '';

  ngOnInit() {
    this.msalBroadcastService.msalSubject$
      .pipe(
        filter((msg: EventMessage) => msg.eventType === EventType.LOGIN_SUCCESS),
      )
      .subscribe((result: EventMessage) => {
        const payload = result.payload as AuthenticationResult;
        this.handleLoginSuccess(payload);
      });
  }

  login() {
    this.loading = true;
    this.error = '';
    this.msalService.loginPopup()
      .subscribe({
        next: (result) => {
          this.handleLoginSuccess(result);
        },
        error: (err) => {
          this.loading = false;
          this.error = 'Login failed. Please try again.';
          console.error(err);
        }
      });
  }

  handleLoginSuccess(result: AuthenticationResult) {
    const accessToken = result.accessToken;
    this.authService.loginWithAzure(accessToken).subscribe({
      next: () => {
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading = false;
        this.error = 'Failed to synchronize account with Company X systems.';
      }
    });
  }
}
