import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { AuditLogComponent } from './features/audit/audit-log.component';
import { authGuard } from './guards/auth.guard';
import { MsalGuard } from '@azure/msal-angular';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'dashboard', component: DashboardComponent, canActivate: [MsalGuard, authGuard] },
  { path: 'audit', component: AuditLogComponent, canActivate: [MsalGuard, authGuard] },
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  { path: '**', redirectTo: '/login' }
];
