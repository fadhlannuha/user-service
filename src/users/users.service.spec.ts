import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { UsersService } from './users.service.js';
import { UserNotFoundException } from '../common/exceptions/user-not-found.exception.js';

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(() => {
    service = new UsersService();
  });

  it('should hide password in UserResponseDto', async () => {
    const users = await service.findAll();
    expect(users.length).toBeGreaterThan(0);
    expect(users[0].password).toBeUndefined();
    expect(JSON.parse(JSON.stringify(users[0]))).not.toHaveProperty('password');
  });

  it('should throw UserNotFoundException for unknown ID', async () => {
    await expect(service.findOne(999)).rejects.toThrow(UserNotFoundException);
  });

  it('should reject duplicate email with 409 ConflictException', async () => {
    await expect(
      service.create({
        name: 'Duplicate',
        email: 'admin@example.com',
        password: 'password123',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('should login with valid credentials and return simulated token', async () => {
    const res = await service.login({
      email: 'admin@example.com',
      password: 'admin123',
    });
    expect(res.tokenType).toBe('Bearer');
    expect(res.accessToken.split('.').length).toBe(3);
    expect(res.user.email).toBe('admin@example.com');
    expect(res.user.password).toBeUndefined();
    expect(JSON.parse(JSON.stringify(res.user))).not.toHaveProperty('password');
  });

  it('should throw UnauthorizedException on invalid login', async () => {
    await expect(
      service.login({
        email: 'admin@example.com',
        password: 'wrongpassword',
      }),
    ).rejects.toThrow(UnauthorizedException);
  });
});
