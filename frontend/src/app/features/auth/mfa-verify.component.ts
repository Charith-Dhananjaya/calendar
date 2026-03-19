import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-mfa-verify',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-slate-100 px-4">
      <div class="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden">
        <div class="p-8">
          <div class="text-center mb-10">
            <h1 class="text-3xl font-bold text-slate-900 mb-2">Two-Step Verification</h1>
            <p class="text-slate-500">Enter the 6-digit code from your authenticator app</p>
          </div>

          <form [formGroup]="mfaForm" (ngSubmit)="onSubmit()" class="space-y-6">
            <div>
              <input type="text" formControlName="code" maxlength="6"
                class="w-full text-center text-3xl tracking-widest px-4 py-4 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                placeholder="000000">
            </div>

            <div *ngIf="error" class="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">
              {{ error }}
            </div>

            <button type="submit" [disabled]="loading || mfaForm.invalid"
              class="w-full py-3 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-lg shadow-md transition-all disabled:opacity-50">
              <span *ngIf="!loading">Verify Code</span>
              <span *ngIf="loading">Verifying...</span>
            </button>
          </form>
          
          <p class="mt-8 text-center text-sm text-slate-500">
            <a href="#" (click)="$event.preventDefault(); onBack()" class="text-primary-600 hover:underline">Back to Login</a>
          </p>
        </div>
      </div>
    </div>
  `
})
export class MfaVerifyComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  mfaForm = this.fb.group({
    code: ['', [Validators.required, Validators.pattern('^[0-9]{6}$')]]
  });

  loading = false;
  error = '';
  token = '';

  ngOnInit() {
    this.token = this.route.snapshot.queryParams['token'];
    if (!this.token) {
      this.router.navigate(['/login']);
    }
  }

  onSubmit() {
    if (this.mfaForm.valid) {
      this.loading = true;
      this.error = '';
      this.authService.verifyMfa(this.token, this.mfaForm.get('code')?.value!).subscribe({
        next: () => {
          this.router.navigate(['/dashboard']);
        },
        error: () => {
          this.loading = false;
          this.error = 'Invalid verification code. Please try again.';
        }
      });
    }
  }

  onBack() {
    this.router.navigate(['/login']);
  }
}
