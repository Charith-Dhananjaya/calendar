import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="min-h-screen bg-slate-50">
      <nav class="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex justify-between h-16">
            <div class="flex items-center">
              <span class="text-2xl font-bold text-primary-600">Company X</span>
            </div>
            <div class="flex items-center space-x-6">
              <a routerLink="/audit" *ngIf="user?.role === 'admin'" 
                class="text-sm font-medium text-slate-600 hover:text-primary-600 transition-colors">Audit Logs</a>
              <button (click)="logout()" 
                class="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-all">Logout</button>
            </div>
          </div>
        </div>
      </nav>

      <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-center">
        <h1 class="text-1xl font-bold text-slate-900 mb-8 text-left">Enterprise Dashboard</h1>
        
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <!-- Profile Card -->
          <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div class="flex items-center space-x-4 mb-6">
              <div class="w-16 h-16 bg-primary-100 text-primary-600 flex items-center justify-center rounded-full text-2xl font-bold">
                {{ user?.fullName?.charAt(0) }}
              </div>
              <div class="text-left">
                <h3 class="text-xl font-bold text-slate-900">{{ user?.fullName }}</h3>
                <p class="text-sm text-slate-500">{{ user?.email }}</p>
              </div>
            </div>
            <div class="space-y-3 text-left">
              <div class="flex justify-between py-2 border-b border-slate-50">
                <span class="text-slate-500">Department</span>
                <span class="font-medium text-slate-800">{{ user?.department }}</span>
              </div>
              <div class="flex justify-between py-2 border-b border-slate-50 text-left">
                <span class="text-slate-500">Role</span>
                <span class="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-xs uppercase font-bold tracking-wider">{{ user?.role }}</span>
              </div>
            </div>
          </div>

          <!-- Security Card -->
          <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h3 class="text-lg font-bold text-slate-900 mb-6 text-left">Account Security</h3>
            <div class="space-y-4">
              <div class="flex items-center justify-between p-4 bg-emerald-50 rounded-xl border border-emerald-100">
                <div class="flex items-center text-emerald-700">
                  <span class="mr-2">🛡️</span>
                  <span class="font-medium">MFA Verified</span>
                </div>
                <span class="text-emerald-600 font-bold text-sm">ACTIVE</span>
              </div>
              <p class="text-sm text-slate-500 text-left">Your account is secured with time-based one-time passwords (TOTP).</p>
              <button class="w-full py-2.5 text-slate-600 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-sm font-medium transition-colors">Manage MFA Settings</button>
            </div>
          </div>
        </div>
      </main>
    </div>
  `
})
export class DashboardComponent implements OnInit {
  private authService = inject(AuthService);
  user: any = null;

  ngOnInit() {
    this.authService.currentUser$.subscribe(user => {
      this.user = user;
    });
  }

  logout() {
    this.authService.logout();
  }
}
