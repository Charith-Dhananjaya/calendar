import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditService } from './audit.service';
import { AuditController } from './audit.controller';
import { AuthEvent } from './entities/auth-event.entity';

@Module({
  imports: [TypeOrmModule.forFeature([AuthEvent])],
  providers: [AuditService],
  controllers: [AuditController],
  exports: [AuditService, TypeOrmModule],
})
export class AuditModule {}
