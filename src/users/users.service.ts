import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { CreateUserDto, UserRole } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { UserResponseDto } from './dto/user-response.dto.js';
import { LoginUserDto } from './dto/login-user.dto.js';
import { UserNotFoundException } from '../common/exceptions/user-not-found.exception.js';

export interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  role: string;
  createdAt: Date;
}

export interface LoginResponse {
  accessToken: string;
  tokenType: string;
  user: UserResponseDto;
}

@Injectable()
export class UsersService {
  private users: User[] = [
    {
      id: 1,
      name: 'Administrator',
      email: 'admin@example.com',
      password: 'admin123',
      role: UserRole.ADMIN,
      createdAt: new Date(),
    },
  ];
  private nextId = 2;

  async findAll(): Promise<UserResponseDto[]> {
    return this.users.map((user) =>
      plainToInstance(UserResponseDto, user, { excludeExtraneousValues: true }),
    );
  }

  async findOne(id: number): Promise<UserResponseDto> {
    const user = this.users.find((u) => u.id === id);
    if (!user) {
      throw new UserNotFoundException(id);
    }
    return plainToInstance(UserResponseDto, user, {
      excludeExtraneousValues: true,
    });
  }

  async findByEmail(email: string): Promise<User | undefined> {
    return this.users.find((u) => u.email === email);
  }

  async create(createUserDto: CreateUserDto): Promise<UserResponseDto> {
    const existing = this.users.find((u) => u.email === createUserDto.email);
    if (existing) {
      throw new ConflictException('Email sudah terdaftar');
    }

    const user: User = {
      id: this.nextId++,
      name: createUserDto.name,
      email: createUserDto.email,
      password: createUserDto.password, // Simulasi, seharusnya di-hash
      role: createUserDto.role || UserRole.USER,
      createdAt: new Date(),
    };

    this.users.push(user);
    return plainToInstance(UserResponseDto, user, {
      excludeExtraneousValues: true,
    });
  }

  async login(loginUserDto: LoginUserDto): Promise<LoginResponse> {
    const user = await this.findByEmail(loginUserDto.email);
    if (!user || user.password !== loginUserDto.password) {
      throw new UnauthorizedException('Email atau password salah');
    }

    // Simulasi pembuatan JWT token
    const header = Buffer.from(
      JSON.stringify({ alg: 'HS256', typ: 'JWT' }),
    ).toString('base64url');
    const payload = Buffer.from(
      JSON.stringify({
        sub: user.id,
        email: user.email,
        role: user.role,
        iat: Math.floor(Date.now() / 1000),
      }),
    ).toString('base64url');
    const signature = Buffer.from(`simulated-secret-${user.id}`).toString(
      'base64url',
    );

    return {
      accessToken: `${header}.${payload}.${signature}`,
      tokenType: 'Bearer',
      user: plainToInstance(UserResponseDto, user, {
        excludeExtraneousValues: true,
      }),
    };
  }

  async update(
    id: number,
    updateUserDto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    const userIndex = this.users.findIndex((u) => u.id === id);
    if (userIndex === -1) {
      throw new UserNotFoundException(id);
    }

    if (updateUserDto.email) {
      const emailTaken = this.users.find(
        (u) => u.id !== id && u.email === updateUserDto.email,
      );
      if (emailTaken) {
        throw new ConflictException('Email sudah terdaftar');
      }
    }

    this.users[userIndex] = {
      ...this.users[userIndex],
      ...updateUserDto,
    };

    return plainToInstance(UserResponseDto, this.users[userIndex], {
      excludeExtraneousValues: true,
    });
  }

  async remove(id: number): Promise<void> {
    const userIndex = this.users.findIndex((u) => u.id === id);
    if (userIndex === -1) {
      throw new UserNotFoundException(id);
    }
    this.users.splice(userIndex, 1);
  }
}
