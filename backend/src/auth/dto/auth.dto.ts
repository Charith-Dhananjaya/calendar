import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @IsEmail()
  email: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(6)
  password: string;
}

export class VerifyMfaDto {
  @IsNotEmpty()
  @IsString()
  token: string; // The short-lived mfa_pending token

  @IsNotEmpty()
  @IsString()
  @MinLength(6)
  code: string; // 6-digit TOTP code
}

export class ConfirmMfaDto {
  @IsNotEmpty()
  @IsString()
  code: string;
}
