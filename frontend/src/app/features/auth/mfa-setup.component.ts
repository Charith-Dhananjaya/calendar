import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import * as QRCode from 'qrcode';

@Component({
  selector: 'app-mfa-setup',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-slate-100 px-4">
      <div class="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden">
        <div class="p-8">
          <div class="text-center mb-10">
            <h1 class="text-3xl font-bold text-slate-900 mb-2">Setup MFA</h1>
            <p class="text-slate-500">Secure your account with two-factor authentication</p>
          </div>

          <div *ngIf="qrCodeData" class="flex flex-col items-center mb-8">
            <p class="text-sm text-slate-600 mb-4 text-center">Scan this QR code with Microsoft Authenticator or Google Authenticator</p>
            <div class="p-4 bg-white border-2 border-slate-100 rounded-xl">
              <img [src]="qrCodeData" alt="MFA QR Code" class="w-48 h-48">
            </div>
            <p class="mt-4 text-xs text-slate-400 font-mono select-all">{{ mfaSecret }}</p>
          </div>

          <form [formGroup]="confirmForm" (ngSubmit)="onConfirm()" class="space-y-6">
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-2 text-center">Verify the setup with a 6-digit code</label>
              <input type="text" formControlName="code" maxlength="6"
                class="w-full text-center text-2xl tracking-widest px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                placeholder="000000">
            </div>

            <div *ngIf="error" class="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100 font-medium">
              {{ error }}
            </div>

            <button type="submit" [disabled]="loading || confirmForm.invalid"
              class="w-full py-3 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-lg shadow-md transition-all disabled:opacity-50">
              <span *ngIf="!loading">Confirm Setup</span>
              <span *ngIf="loading">Confirming...</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  `
})
export class MfaSetupComponent implements OnInit {
  private authService = inject(AuthService);
  private fb = inject(FormBuilder);
  private router = inject(Router);

  qrCodeData: string | null = null;
  mfaSecret: string | null = null;
  loading = false;
  error = '';

  confirmForm = this.fb.group({
    code: ['', [Validators.required, Validators.pattern('^[0-9]{6}$')]]
  });

  ngOnInit() {
    this.authService.setupMfa().subscribe({
      next: (res) => {
        this.mfaSecret = res.base32;
        this.generateQrCode(res.otpauth_url);
      },
      error: () => {
        this.error = 'Failed to generate MFA setup. Please refresh the page.';
      }
    });
  }

  async generateQrCode(url: string) {
    try {
      this.qrCodeData = await QRCode.toDataURL(url);
    } catch (err) {
      console.error('Failed to generate QR code', err);
      this.error = 'Could not display QR code. Please use the secret key below.';
    }
  }

  onConfirm() {
    if (this.confirmForm.valid) {
      this.loading = true;
      this.error = '';
      this.authService.confirmMfa(this.confirmForm.get('code')?.value!).subscribe({
        next: () => {
          this.router.navigate(['/dashboard']);
        },
        error: () => {
          this.loading = false;
          this.error = 'Invalid code. Please ensure you scanned the QR code correctly.';
        }
      });
    }
  }
}
