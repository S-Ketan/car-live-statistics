import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { Prisma } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) { }

  // Create a user with hashed password
  async create(dto: CreateUserDto) {
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(dto.password, saltRounds);
    
    try {
      return await this.prisma.user.create({
        data: {
          name: dto.name,
          email: dto.email,
          password: Buffer.from(hashedPassword, 'utf-8'),
          avatar: dto.avatar ? Buffer.from(dto.avatar, 'base64') : undefined,
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        // P2002 is the error code for unique constraint violation
        if (error.code === 'P2002') {
          throw new ConflictException('Email already exists');
        }
      }
      throw error;
    }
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
  async update(id: number, dto: UpdateUserDto) {
    const data: Partial<User> = {
      name: dto.name,
      email: dto.email,
    };

    // If updating password, verify current password first
    if (dto.password) {
      if (!dto.currentPassword) {
        throw new UnauthorizedException('Current password is required to change password');
      }

      // Fetch the user to verify current password
      const user = await this.prisma.user.findUnique({ where: { id } });
      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      // Convert stored Buffer/Uint8Array to string (hashed password)
      let storedHashedPassword: string;
      const passwordData = user.password as any;
      if (passwordData instanceof Uint8Array) {
        storedHashedPassword = Buffer.from(passwordData).toString('utf-8');
      } else if (Buffer.isBuffer(passwordData)) {
        storedHashedPassword = passwordData.toString('utf-8');
      } else if (typeof passwordData === 'string') {
        storedHashedPassword = passwordData;
      } else {
        storedHashedPassword = String(passwordData);
      }

      // Verify current password
      const isPasswordValid = await bcrypt.compare(
        dto.currentPassword,
        storedHashedPassword
      );

      if (!isPasswordValid) {
        throw new UnauthorizedException('Current password is incorrect');
      }

      // Hash new password
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(dto.password, saltRounds);
      data.password = Buffer.from(hashedPassword, 'utf-8');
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


}
