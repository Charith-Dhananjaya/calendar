import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-audit-log',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-screen bg-slate-50">
      <main class="max-w-7xl mx-auto px-4 py-8">
        <div class="mb-8 flex justify-between items-end">
          <div>
            <h1 class="text-3xl font-bold text-slate-900 mb-2">Audit Logs</h1>
            <p class="text-slate-500">Security event history for Company X</p>
          </div>
          <div class="flex space-x-4">
             <input type="date" [(ngModel)]="filters.dateFrom" (change)="loadLogs()" class="px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-primary-500">
             <select [(ngModel)]="filters.eventType" (change)="loadLogs()" class="px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-primary-500">
               <option value="">All Events</option>
               <option value="LOGIN_SUCCESS">Login Success</option>
               <option value="MFA_SUCCESS">MFA Success</option>
               <option value="LOGOUT">Logout</option>
             </select>
          </div>
        </div>

        <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <table class="w-full text-left">
            <thead class="bg-slate-50 border-b border-slate-100">
              <tr>
                <th class="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Timestamp</th>
                <th class="px-6 py-4 text-xs font-bold text-slate-500 uppercase">User</th>
                <th class="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Event</th>
                <th class="px-6 py-4 text-xs font-bold text-slate-500 uppercase">IP Address</th>
                <th class="px-6 py-4 text-xs font-bold text-slate-500 uppercase">User Agent</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr *ngFor="let log of logs" class="hover:bg-slate-50 transition-colors">
                <td class="px-6 py-4 text-sm text-slate-600">{{ log.createdAt | date:'medium' }}</td>
                <td class="px-6 py-4">
                  <div class="font-medium text-slate-900">{{ log.user?.fullName }}</div>
                  <div class="text-xs text-slate-500">{{ log.user?.email }}</div>
                </td>
                <td class="px-6 py-4">
                  <span [ngClass]="{
                    'bg-emerald-100 text-emerald-700': log.eventType.includes('SUCCESS'),
                    'bg-red-100 text-red-700': log.eventType.includes('FAILED'),
                    'bg-slate-100 text-slate-700': log.eventType === 'LOGOUT'
                  }" class="px-2 py-1 rounded text-xs font-bold tracking-tight">
                    {{ log.eventType }}
                  </span>
                </td>
                <td class="px-6 py-4 text-sm text-slate-500">{{ log.ipAddress }}</td>
                <td class="px-6 py-4 text-xs text-slate-400 max-w-xs truncate">{{ log.userAgent }}</td>
              </tr>
            </tbody>
          </table>

          <div class="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
            <p class="text-sm text-slate-500">Showing page {{ filters.page }} of {{ lastPage }}</p>
            <div class="flex space-x-2">
              <button (click)="changePage(-1)" [disabled]="filters.page === 1" 
                class="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium disabled:opacity-50">Previous</button>
              <button (click)="changePage(1)" [disabled]="filters.page === lastPage" 
                class="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium disabled:opacity-50">Next</button>
            </div>
          </div>
        </div>
      </main>
    </div>
  `
})
export class AuditLogComponent implements OnInit {
  private http = inject(HttpClient);
  logs: any[] = [];
  lastPage = 1;
  filters = {
    page: 1,
    limit: 10,
    eventType: '',
    dateFrom: '',
    dateTo: ''
  };

  ngOnInit() {
    this.loadLogs();
  }

  loadLogs() {
    let params: any = { ...this.filters };
    Object.keys(params).forEach(key => !params[key] && delete params[key]);

    this.http.get<any>(`${environment.apiUrl}/audit/logs`, { params }).subscribe(res => {
      this.logs = res.items;
      this.lastPage = res.lastPage;
    });
  }

  changePage(delta: number) {
    this.filters.page += delta;
    this.loadLogs();
  }
}
