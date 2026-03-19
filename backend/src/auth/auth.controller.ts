import { Controller, Post, Body, Get, UseGuards, Req, Request, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { AuthGuard } from '@nestjs/passport';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private jwtService: JwtService,
  ) {}

  @Post('azure/login')
  @UseGuards(AuthGuard('azure-ad'))
  async azureLogin(@Request() req) {
    const user = req.user;
    
    // Issue a local JWT so the rest of the app (Dashboard/Audit) works as before
    const payload = { 
      sub: user.id, 
      email: user.email, 
      role: user.role, 
      mfa_verified: true 
    };
    
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        department: user.department,
        mfaEnabled: true,
      },
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getMe(@Req() req: any) {
    return this.authService.findUserById(req.user.id || req.user.sub);
  }

  @Post('logout')
  async logout() {
    return { success: true };
  }
}
