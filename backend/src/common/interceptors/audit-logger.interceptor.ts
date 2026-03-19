import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuthEvent } from '../../audit/entities/auth-event.entity';
import { AuthEventType } from '../enums';

@Injectable()
export class AuditLoggerInterceptor implements NestInterceptor {
  constructor(
    @InjectRepository(AuthEvent)
    private auditRepository: Repository<AuthEvent>,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const url = request.url;
    const method = request.method;

    return next.handle().pipe(
      tap(async (data) => {
        let eventType: AuthEventType | null = null;

        if (url === '/auth/login' && method === 'POST') {
          eventType = AuthEventType.LOGIN_SUCCESS;
        } else if (url === '/auth/mfa/verify' && method === 'POST') {
          eventType = AuthEventType.MFA_SUCCESS;
        } else if (url === '/auth/logout' && method === 'POST') {
          eventType = AuthEventType.LOGOUT;
        }

        if (eventType) {
          const userId = user?.id || data?.user?.id;
          const authEvent = this.auditRepository.create({
            userId,
            eventType,
            ipAddress: request.ip,
            userAgent: request.get('user-agent'),
          });
          await this.auditRepository.save(authEvent);
        }
      }),
    );
  }
}
