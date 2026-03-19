import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import * as speakeasy from 'speakeasy';
import { UserRole, AuthEventType } from '../common/enums';
import { User } from '../users/entities/user.entity';
import { LoginDto, VerifyMfaDto } from './dto/auth.dto';
import { ConfigService } from '@nestjs/config';
import { encrypt, decrypt } from '../common/utils/crypto.util';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async findUserById(id: string) {
    return this.usersRepository.findOne({ where: { id } });
  }

  async validateAzureUser(payload: any) {
    const { oid, email, name, preferred_username } = payload;
    const userEmail = email || preferred_username;

    let user = await this.usersRepository.findOne({
      where: [{ azureObjectId: oid }, { email: userEmail }],
    });

    if (!user) {
      // JIT Provisioning
      user = this.usersRepository.create({
        azureObjectId: oid,
        email: userEmail,
        fullName: name || userEmail,
        role: UserRole.EMPLOYEE,
        department: 'Default',
        mfaEnabled: true, // Azure handles MFA
        mfaVerified: true,
      });
      await this.usersRepository.save(user);
    } else if (!user.azureObjectId) {
      // Link existing local account to Azure
      user.azureObjectId = oid;
      user.mfaEnabled = true;
      user.mfaVerified = true;
      await this.usersRepository.save(user);
    }

    return user;
  }
}
