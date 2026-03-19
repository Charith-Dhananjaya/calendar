import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { UserRole } from '../common/enums';

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  constructor(private usersService: UsersService) {}

  async onApplicationBootstrap() {
    const users = await this.usersService.findAll();
    if (users.length === 0) {
      console.log('Seeding initial users...');

      const seedData = [
        {
          fullName: 'Admin User',
          email: 'admin@companyx.com',
          password: 'Password123!',
          department: 'IT',
          role: UserRole.ADMIN,
        },
        {
          fullName: 'HR Manager',
          email: 'hr@companyx.com',
          password: 'Password123!',
          department: 'Human Resources',
          role: UserRole.HR,
        },
        {
          fullName: 'Finance Specialist',
          email: 'finance@companyx.com',
          password: 'Password123!',
          department: 'Finance',
          role: UserRole.FINANCE,
        },
        {
          fullName: 'Lead Engineer',
          email: 'engineer@companyx.com',
          password: 'Password123!',
          department: 'Engineering',
          role: UserRole.ENGINEER,
        },
        {
          fullName: 'Standard Employee',
          email: 'employee@companyx.com',
          password: 'Password123!',
          department: 'Operations',
          role: UserRole.EMPLOYEE,
        },
      ];

      for (const data of seedData) {
        await this.usersService.create(data);
      }
      console.log('Seeding complete.');
    }
  }
}
