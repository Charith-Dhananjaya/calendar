import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';

@Injectable()
export class MfaGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user || user.mfa_pending) {
      throw new UnauthorizedException('MFA verification required');
    }

    if (!user.mfa_verified) {
      throw new UnauthorizedException('MFA not verified');
    }

    return true;
  }
}
