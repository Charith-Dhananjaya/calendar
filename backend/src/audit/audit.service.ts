import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { AuthEvent } from './entities/auth-event.entity';

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuthEvent)
    private auditRepository: Repository<AuthEvent>,
  ) {}

  async getLogs(filters: any) {
    const { page, limit, userId, eventType, dateFrom, dateTo } = filters;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (userId) where.userId = userId;
    if (eventType) where.eventType = eventType;
    if (dateFrom && dateTo) {
      where.createdAt = Between(new Date(dateFrom), new Date(dateTo));
    }

    const [items, total] = await this.auditRepository.findAndCount({
      where,
      order: { createdAt: 'DESC' },
      take: limit,
      skip,
      relations: ['user'],
    });

    return {
      items,
      total,
      page,
      lastPage: Math.ceil(total / limit),
    };
  }
}
