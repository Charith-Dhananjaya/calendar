export enum UserRole {
  ADMIN = 'admin',
  HR = 'hr',
  FINANCE = 'finance',
  ENGINEER = 'engineer',
  EMPLOYEE = 'employee',
}

export enum AuthEventType {
  LOGIN_SUCCESS = 'LOGIN_SUCCESS',
  LOGIN_FAILED = 'LOGIN_FAILED',
  MFA_SUCCESS = 'MFA_SUCCESS',
  MFA_FAILED = 'MFA_FAILED',
  LOGOUT = 'LOGOUT',
}
