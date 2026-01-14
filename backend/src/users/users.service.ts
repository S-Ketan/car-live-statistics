import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) { }

  // Create a user (store password as plain string)
  async create(dto: CreateUserDto) {
  return this.prisma.user.create({
    data: {
      name: dto.name,
      email: dto.email,
      password: Buffer.from(dto.password, 'utf-8'), // store as Buffer
      avatar: dto.avatar ? Buffer.from(dto.avatar, 'base64') : undefined,
    },
  });
}

  // Get all users
  findAll() {
    return this.prisma.user.findMany({
      include: { role: true },
    });
  }

  // Get one user by ID
  findOne(id: number) {
    return this.prisma.user.findUniqueOrThrow({
      where: { id },
      include: { role: true, drives: true },
    });
  }

  // Update a user
  update(id: number, dto: UpdateUserDto) {
    const data: Partial<User> = {
      name: dto.name,
      email: dto.email,
    };

    if (dto.password) {
      data.password = Buffer.from(dto.password, 'utf-8')// plain string
    }

    if (dto.avatar) {
      data.avatar = Buffer.from(dto.avatar, 'base64');
    }

    return this.prisma.user.update({
      where: { id },
      data,
    });
  }

  // Delete a user
  remove(id: number) {
    return this.prisma.user.delete({ where: { id } });
  }

  // Add a role
  async addRoleToUser(userId: number, roleId: number) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { role: { connect: { id: roleId } } },
      include: { role: true },
    });
  }

  // Remove a role
  async removeRoleFromUser(userId: number, roleId: number) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { role: { disconnect: { id: roleId } } },
      include: { role: true },
    });
  }

  // Login method
  async login(email: string, password: string) {
    const user = await this.prisma.user.findFirst({ where: { email } });
    if (!user) throw new UnauthorizedException('Invalid email or password');

    // Convert stored Buffer/Uint8Array to string
    let storedPassword: string;
    const passwordData = user.password as any;
    if (passwordData instanceof Uint8Array) {
      storedPassword = Buffer.from(passwordData).toString('utf-8');
    } else if (Buffer.isBuffer(passwordData)) {
      storedPassword = passwordData.toString('utf-8');
    } else if (typeof passwordData === 'string') {
      storedPassword = passwordData;
    } else {
      storedPassword = String(passwordData);
    }

    // Compare passwords
    if (storedPassword !== password) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const { password: _ignored, ...safeUser } = user;
    return safeUser;
  }
}
