import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, tap, throwError, catchError } from 'rxjs';
import { environment } from '../environments/environment';
import { jwtDecode } from 'jwt-decode';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private apiUrl = environment.apiUrl;

  private currentUserSubject = new BehaviorSubject<any>(null);
  currentUser$ = this.currentUserSubject.asObservable();

  constructor() {
    this.loadUserFromToken();
  }

  login(credentials: { email: string; password: any }) {
    return this.http.post<any>(`${this.apiUrl}/auth/login`, credentials).pipe(
      catchError(err => throwError(() => err))
    );
  }

  loginWithAzure(azureToken: string) {
    return this.http.post<any>(`${this.apiUrl}/auth/azure/login`, {}, {
      headers: { Authorization: `Bearer ${azureToken}` }
    }).pipe(
      tap(res => {
        if (res.access_token) {
          localStorage.setItem('access_token', res.access_token);
          this.loadUserFromToken();
        }
      })
    );
  }

  verifyMfa(token: string, code: string) {
    return this.http.post<any>(`${this.apiUrl}/auth/mfa/verify`, { token, code }).pipe(
      tap(res => {
        if (res.access_token) {
          localStorage.setItem('access_token', res.access_token);
          this.loadUserFromToken();
        }
      })
    );
  }

  setupMfa() {
    return this.http.post<any>(`${this.apiUrl}/auth/mfa/setup`, {});
  }

  confirmMfa(code: string) {
    return this.http.post<any>(`${this.apiUrl}/auth/mfa/confirm`, { code });
  }

  logout() {
    this.http.post(`${this.apiUrl}/auth/logout`, {}).subscribe();
    localStorage.removeItem('access_token');
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }

  private loadUserFromToken() {
    const token = localStorage.getItem('access_token');
    if (token) {
      try {
        const decoded: any = jwtDecode(token);
        if (decoded.exp * 1000 > Date.now()) {
          this.currentUserSubject.next(decoded);
        } else {
          localStorage.removeItem('access_token');
        }
      } catch (e) {
        localStorage.removeItem('access_token');
      }
    }
  }

  getToken() {
    return localStorage.getItem('access_token');
  }

  isLoggedIn() {
    const user = this.currentUserSubject.value;
    return !!user && user.mfa_verified;
  }

  isMfaPending() {
    const user = this.currentUserSubject.value;
    return !!user && !user.mfa_verified;
  }
}
